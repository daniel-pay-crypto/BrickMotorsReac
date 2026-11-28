import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from '../../../components/organisms/Navbar';

const renderNavbar = (props = {}) =>
  render(
    <MemoryRouter>
      <Navbar {...props} />
    </MemoryRouter>
  );

const admin = { nombre: 'Administrador', correo: 'admin@gmail.com', esAdmin: true };
const cliente = { nombre: 'Ana Gómez', correo: 'ana@gmail.com', esAdmin: false };

describe('Navbar Component', () => {
  it('renderiza los enlaces del menu', () => {
    renderNavbar();
    expect(screen.getByText('Inicio')).toBeTruthy();
    expect(screen.getByText('Productos')).toBeTruthy();
    expect(screen.getByText('Contacto')).toBeTruthy();
    expect(screen.getByText('Proyecto Star Wars').getAttribute('href')).toBe('/estrella-de-la-muerte');
  });

  it('renderiza los enlaces de iniciar sesion y registrarse', () => {
    renderNavbar();
    expect(screen.getByText('Iniciar Sesion').getAttribute('href')).toBe('/login');
    expect(screen.getByText('Registrarse').getAttribute('href')).toBe('/registro');
  });

  it('comunica el estado del menú y lo cierra al elegir un enlace', () => {
    const { container } = renderNavbar();
    const menu = container.querySelector('#menu');
    const boton = screen.getByLabelText('Abrir menú');
    expect(boton.getAttribute('aria-controls')).toBe(menu.id);
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(menu.classList.contains('activo')).toBe(false);
    fireEvent.click(boton);
    expect(screen.getByLabelText('Cerrar menú')).toBe(boton);
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(menu.classList.contains('activo')).toBe(true);
    fireEvent.click(screen.getByText('Blog'));
    expect(screen.getByLabelText('Abrir menú')).toBe(boton);
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(menu.classList.contains('activo')).toBe(false);
  });

  it('cierra con Escape desde un enlace y devuelve el foco al botón', () => {
    const { container } = renderNavbar();
    const boton = screen.getByLabelText('Abrir menú');
    const menu = container.querySelector('#menu');
    fireEvent.click(boton);
    const enlace = screen.getByText('Productos');
    enlace.focus();
    expect(document.activeElement).toBe(enlace);
    fireEvent.keyDown(enlace, { key: 'Escape' });
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(menu.classList.contains('activo')).toBe(false);
    expect(document.activeElement).toBe(boton);
  });

  it('muestra el saludo y el panel admin para el admin y cierra sesion', () => {
    const onCerrarSesion = jasmine.createSpy('onCerrarSesion');
    renderNavbar({ usuario: admin, onCerrarSesion });
    expect(screen.getByText('Hola, Administrador')).toBeTruthy();
    expect(screen.getByText('Panel Admin').getAttribute('href')).toBe('/admin');
    expect(screen.queryByText('Iniciar Sesion')).toBeNull();
    fireEvent.click(screen.getByText('Cerrar sesión'));
    expect(onCerrarSesion).toHaveBeenCalled();
  });

  it('no muestra el panel admin a un cliente', () => {
    renderNavbar({ usuario: cliente });
    expect(screen.getByText('Hola, Ana')).toBeTruthy();
    expect(screen.queryByText('Panel Admin')).toBeNull();
  });

  it('muestra la cantidad del carrito y avisa al hacer click', () => {
    const onAbrirCarrito = jasmine.createSpy('onAbrirCarrito');
    renderNavbar({ cantidadCarrito: 3, onAbrirCarrito });
    expect(screen.getByText('3')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Abrir carrito'));
    expect(onAbrirCarrito).toHaveBeenCalled();
  });

  it('muestra el logo de la tienda con enlace al inicio', () => {
    renderNavbar();
    expect(screen.getByLabelText('Brick Motors, ir al inicio').getAttribute('href')).toBe('/');
  });
});
