import './Navbar.css';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../atoms/Logo';

export function Navbar({
  usuario = null,
  onCerrarSesion = () => {},
  cantidadCarrito = 0,
  onAbrirCarrito = () => {},
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const botonMenuRef = useRef(null);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setMenuAbierto(abierto => !abierto);
  };

  const cerrarMenu = () => {
    setMenuAbierto(false);
  };

  const salir = () => {
    onCerrarSesion();
    navigate('/');
  };

  const manejarTecladoMenu = (event) => {
    if (event.key === 'Escape' && menuAbierto) {
      cerrarMenu();
      botonMenuRef.current?.focus();
    }
  };

  return (
    <header className="barra-navegacion" onKeyDown={manejarTecladoMenu}>
      <Logo />
      <button
        ref={botonMenuRef}
        type="button"
        className="btn-hamburguesa"
        onClick={toggleMenu}
        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={menuAbierto}
        aria-controls="menu"
      >
        <span aria-hidden="true">☰</span>
      </button>

      <nav className={`menu-enlaces ${menuAbierto ? 'activo' : ''}`} id="menu" aria-label="Navegación principal">
        <Link to="/" onClick={cerrarMenu}>Inicio</Link>
        <Link to="/productos" onClick={cerrarMenu}>Productos</Link>
        <Link to="/nosotros" onClick={cerrarMenu}>Nosotros</Link>
        <Link to="/blog" onClick={cerrarMenu}>Blog</Link>
        <Link to="/contacto" onClick={cerrarMenu}>Contacto</Link>
        <Link to="/cherno" onClick={cerrarMenu}>Cherno</Link>
        <Link to="/estrella-de-la-muerte" onClick={cerrarMenu}>Proyecto Star Wars</Link>
      </nav>

      <div className="nav-derecha">
        <div className="botones-sesion">
          {usuario ? (
            <>
              <span className="saludo-usuario">Hola, {usuario.nombre.split(' ')[0]}</span>
              <Link to="/pedidos" className="btn-registro">Mis pedidos</Link>
              {(usuario.esAdmin || usuario.rol === 'VENDEDOR') && (
                <Link to="/admin" className="btn-registro">Panel Admin</Link>
              )}
              <button className="btn-sesion" onClick={salir}>Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-sesion">Iniciar Sesion</Link>
              <Link to="/registro" className="btn-registro">Registrarse</Link>
            </>
          )}
        </div>
        <button className="btn-carrito" onClick={onAbrirCarrito} aria-label="Abrir carrito">
          🛒
          {cantidadCarrito > 0 && <span className="contador-carrito">{cantidadCarrito}</span>}
        </button>
      </div>
    </header>
  );
}
