import { useState } from 'react';
import { useRecurso } from '../../hooks/useRecurso';
import { api } from '../../data/api';

const estados = {
  PENDIENTE: 'Pendiente', PAGADO: 'Pagado', ENVIADO: 'Enviado',
  ENTREGADO: 'Entregado', CANCELADO: 'Cancelado',
};

export function MovimientosTienda({ seccion }) {
  const pedidos = seccion === 'pedidos';
  const recurso = pedidos ? 'pedidos' : 'mensajes';
  const { datos = [], error, cargando, recargar } = useRecurso(seccion);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [fallo, setFallo] = useState('');
  const ocupado = cargando || guardando;

  async function guardar(ruta, metodo, cuerpo, confirmacion) {
    setGuardando(true);
    setFallo('');
    setAviso('');
    try {
      await api(ruta, metodo, cuerpo);
      setAviso(confirmacion);
      recargar();
    } catch (e) {
      setFallo(e.message);
    } finally {
      setGuardando(false);
    }
  }

  function actualizar() {
    setFallo('');
    setAviso('');
    recargar();
  }

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3 flex-wrap">
        <h2 className="mb-0">{pedidos ? 'Pedidos' : 'Contacto'}</h2>
        <button className="btn btn-outline-dark" type="button" onClick={actualizar} disabled={ocupado}>
          {error ? 'Reintentar' : 'Actualizar'}
        </button>
      </div>
      <div role="status">
        {aviso && <p className="alert alert-success">{aviso}</p>}
        {cargando && <p>Cargando {recurso}…</p>}
        {!cargando && !error && datos.length === 0 && <p className="border rounded p-3">Aún no hay {recurso}.</p>}
      </div>
      {!cargando && error && <p className="alert alert-danger" role="alert">No pudimos cargar los {recurso}. {error.message}</p>}
      {fallo && <p className="alert alert-danger" role="alert">{fallo}</p>}
      {datos.map(item => (
        <article key={item.id} className="card p-3 mb-2 text-start">
          {pedidos ? (
            <>
              <h3 className="h5">Pedido #{item.id}</h3>
              <p>{item.nombreUsuario} · {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(item.total)}</p>
              <ul>{item.detalles.map(d => <li key={d.productoId}>{d.nombreProducto} × {d.cantidad}</li>)}</ul>
              <label>Estado del pedido #{item.id}
                <select className="form-select" value={item.estado} disabled={ocupado || ['ENTREGADO', 'CANCELADO'].includes(item.estado)}
                  onChange={e => {
                    const estado = e.target.value;
                    guardar('pedidos/' + item.id + '/estado', 'PATCH', { estado }, 'Pedido #' + item.id + ' actualizado a ' + estados[estado] + '.');
                  }}>
                  {Object.entries(estados).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                </select>
              </label>
            </>
          ) : (
            <>
              <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                <h3 className="h5 mb-0">{item.nombre}</h3>
                <span className={'badge ' + (item.leido ? 'text-bg-secondary' : 'text-bg-warning')}>{item.leido ? 'Leído' : 'Sin leer'}</span>
              </div>
              <p className="text-break text-body-secondary">{item.correo}</p>
              <p className="text-break">{item.mensaje}</p>
              <div className="d-flex gap-2 flex-wrap">
                {!item.leido && <button className="btn btn-outline-primary" type="button" disabled={ocupado}
                  onClick={() => guardar('contacto/' + item.id + '/leido', 'PATCH', undefined, 'Mensaje marcado como leído.')}>Marcar leído</button>}
                <button className="btn btn-outline-danger" type="button" disabled={ocupado}
                  onClick={() => guardar('contacto/' + item.id, 'DELETE', undefined, 'Mensaje eliminado.')}>Eliminar</button>
              </div>
            </>
          )}
        </article>
      ))}
    </section>
  );
}
