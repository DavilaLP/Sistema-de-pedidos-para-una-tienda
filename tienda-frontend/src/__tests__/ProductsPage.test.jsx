import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import ProductsPage from '../pages/ProductsPage';
import * as productService from '../services/productService';
import * as orderService from '../services/orderService';

vi.mock('../services/productService');
vi.mock('../services/orderService');

const mockUseAuth = vi.fn();
vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
  AuthProvider: ({ children }) => children,
}));

const mockProducts = [
  { id: 1, name: 'Laptop Gamer', price: 1200, stock: 10 },
  { id: 2, name: 'Mouse USB', price: 25, stock: 0 },
];

describe('ProductsPage - Pruebas de CRUD, compra CLIENTE y Validaciones', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { username: 'admin', role: 'ADMIN' },
      logoutUser: vi.fn(),
    });
    productService.getProducts.mockResolvedValue({ data: mockProducts });
  });

  test('renderiza la lista de productos y botones de administración', async () => {
    render(
      <BrowserRouter>
        <ProductsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Laptop Gamer')).toBeInTheDocument();
      expect(screen.getByText('Mouse USB')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /\+ nuevo producto/i })).toBeInTheDocument();
  });

  test('valida campos obligatorios y rechaza stock decimal o negativo', async () => {
    render(
      <BrowserRouter>
        <ProductsPage />
      </BrowserRouter>
    );

    await waitFor(() => expect(screen.getByText('Laptop Gamer')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /\+ nuevo producto/i }));

    // Guardar vacío
    fireEvent.click(screen.getByRole('button', { name: /crear/i }));

    expect(screen.getByText(/El nombre es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/El precio debe ser un número mayor a 0/i)).toBeInTheDocument();
    expect(screen.getByText(/El stock debe ser un número entero mayor o igual a 0/i)).toBeInTheDocument();

    // Probar stock decimal 2.5
    const nameInput = screen.getByLabelText(/Nombre/i);
    const priceInput = screen.getByLabelText(/Precio/i);
    const stockInput = screen.getByLabelText(/Stock/i);

    fireEvent.change(nameInput, { target: { value: 'Teclado Mecanico' } });
    fireEvent.change(priceInput, { target: { value: '80' } });
    fireEvent.change(stockInput, { target: { value: '2.5' } });

    fireEvent.click(screen.getByRole('button', { name: /crear/i }));

    expect(screen.getByText(/El stock debe ser un número entero mayor o igual a 0/i)).toBeInTheDocument();
  });

  test('el CLIENTE ve botones Comprar/Agotado y no ve acciones de ADMIN', async () => {
    mockUseAuth.mockReturnValue({
      user: { username: 'cliente', role: 'CLIENTE' },
      logoutUser: vi.fn(),
    });

    render(
      <BrowserRouter>
        <ProductsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Laptop Gamer')).toBeInTheDocument();
      expect(screen.getByText('Mouse USB')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /\+ nuevo producto/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();

    const buyButton = screen.getByRole('button', { name: /comprar/i });
    const soldOutButton = screen.getByRole('button', { name: /agotado/i });
    expect(buyButton).toBeEnabled();
    expect(soldOutButton).toBeDisabled();
  });

  test('el CLIENTE valida cantidad, calcula total y confirma compra desde el modal', async () => {
    mockUseAuth.mockReturnValue({
      user: { username: 'cliente', role: 'CLIENTE' },
      logoutUser: vi.fn(),
    });
    orderService.createOrder.mockResolvedValue({
      data: { id: 99, total: 2400 },
    });

    render(
      <BrowserRouter>
        <ProductsPage />
      </BrowserRouter>
    );

    await waitFor(() => expect(screen.getByText('Laptop Gamer')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /comprar/i }));
    expect(screen.getByText(/Realizar Pedido/i)).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/Cantidad a comprar/i);

    // Cantidad inválida <= 0
    fireEvent.change(qtyInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /confirmar pedido/i }));
    expect(screen.getByText(/La cantidad debe ser un número entero mayor a 0/i)).toBeInTheDocument();

    // Cantidad mayor al stock disponible
    fireEvent.change(qtyInput, { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: /confirmar pedido/i }));
    expect(screen.getByText(/Solo hay 10 unidades disponibles en stock/i)).toBeInTheDocument();

    // Compra válida de 2 unidades
    fireEvent.change(qtyInput, { target: { value: '2' } });
    expect(screen.getByText(/S\/ 2400\.00/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /confirmar pedido/i }));

    await waitFor(() => {
      expect(orderService.createOrder).toHaveBeenCalledWith({
        clientName: 'cliente',
        items: [{ productId: 1, quantity: 2 }],
      });
      expect(screen.getByRole('alert')).toHaveTextContent(
        '¡Pedido #99 realizado con éxito por S/ 2400.00!'
      );
    });
  });
});
