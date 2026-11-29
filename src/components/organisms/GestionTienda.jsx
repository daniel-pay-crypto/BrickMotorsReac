import { useState } from 'react';
import { useRecurso } from '../../hooks/useRecurso';
import { api } from '../../data/api';
import Button from '../atoms/Button.jsx';

import { MovimientosTienda } from './MovimientosTienda';

export function GestionTienda({ seccion }) {
  return seccion === 'categorias' ? <Categorias /> : <MovimientosTienda key={seccion} seccion={seccion} />;
}

function Categorias() {
  const { datos = [], error, recargar } = useRecurso('categorias');
  const [fallo, setFallo] = useState('');
  const [nombre, setNombre] = useState('');
  const [id, setId] = useState(null);
  async function guardar(ruta, metodo, datos) {
    try {
      await api(ruta, metodo, datos);
      setFallo('');
      setNombre('');
      setId(null);
      recargar();
    } catch (e) { setFallo(e.message); }
  }
  return <section><h2 className="text-capitalize">Categorías</h2>
    {(error || fallo) && <p role="alert">{fallo || error.message}</p>}
    <form className="mb-3" onSubmit={e => {
      e.preventDefault();
      guardar(id ? 'categorias/' + id : 'categorias', id ? 'PUT' : 'POST', { nombre });
    }}>
      <label>Categoría<input className="form-control" required value={nombre} onChange={e => setNombre(e.target.value)} /></label>
      <Button type="submit">{id ? 'Guardar cambios' : 'Crear categoría'}</Button>
      {id && <Button type="button" onClick={() => { setId(null); setNombre(''); }}>Cancelar</Button>}
    </form>
    {datos.map(item => <article className="card p-3 mb-2" key={item.id}>
      <div><strong>{item.nombre}</strong>
        <Button variant="warning" onClick={() => { setNombre(item.nombre); setId(item.id); }}>Editar</Button>
        <Button variant="danger" onClick={() => guardar('categorias/' + item.id, 'DELETE')}>Eliminar</Button></div>
    </article>)}
  </section>;
}
