import { render, screen, fireEvent } from '@testing-library/react';
import { GestionTienda } from '../../../components/organisms/GestionTienda';

const json = (datos, status = 200) => new Response(JSON.stringify(datos), { status });
const pedido = { id: 24, estado: 'PAGADO', total: 12000, nombreUsuario: 'Ana', detalles: [] };
const mensaje = { id: 4, nombre: 'Ana', correo: 'ana@example.com', mensaje: 'Consulta', leido: false };

describe('Pedidos y contacto del panel', () => {
  it('carga, permite reintentar y vuelve a consultar el catálogo de pedidos', async () => {
    window.fetch.and.returnValues(
      Promise.resolve(json({ detalle: 'Servicio no disponible' }, 503)),
      Promise.resolve(json([])),
      Promise.resolve(json([pedido]))
    );
    render(<GestionTienda seccion="pedidos" />);
    expect(screen.getByText('Cargando pedidos…')).toBeTruthy();
    expect((await screen.findByRole('alert')).textContent).toContain('No pudimos cargar los pedidos');
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Aún no hay pedidos.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Actualizar' }));
    expect(await screen.findByText('Pedido #24')).toBeTruthy();
  });

  it('confirma el estado del pedido solo cuando se guarda', async () => {
    window.fetch.and.returnValues(
      Promise.resolve(json([pedido])),
      Promise.resolve(json({ detalle: 'Cambio rechazado' }, 400)),
      Promise.resolve(json({})),
      Promise.resolve(json([{ ...pedido, estado: 'ENVIADO' }]))
    );
    render(<GestionTienda seccion="pedidos" />);
    const campo = await screen.findByRole('combobox');
    fireEvent.change(campo, { target: { value: 'ENVIADO' } });
    expect(await screen.findByText('Cambio rechazado')).toBeTruthy();
    expect(screen.queryByText('Pedido #24 actualizado a Enviado.')).toBeNull();
    fireEvent.change(campo, { target: { value: 'ENVIADO' } });
    expect(await screen.findByText('Pedido #24 actualizado a Enviado.')).toBeTruthy();
    expect(window.fetch.calls.argsFor(2)[1].body).toBe(JSON.stringify({ estado: 'ENVIADO' }));
  });

  it('distingue los mensajes leídos y confirma su eliminación', async () => {
    window.fetch.and.returnValues(
      Promise.resolve(json([mensaje])), Promise.resolve(json({})),
      Promise.resolve(json([{ ...mensaje, leido: true }])), Promise.resolve(json({})), Promise.resolve(json([]))
    );
    render(<GestionTienda seccion="contacto" />);
    expect(await screen.findByText('Sin leer')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Marcar leído' }));
    expect(await screen.findByText('Leído')).toBeTruthy();
    expect(screen.getByText('Mensaje marcado como leído.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByText('Aún no hay mensajes.')).toBeTruthy();
    expect(screen.getByText('Mensaje eliminado.')).toBeTruthy();
  });
});
