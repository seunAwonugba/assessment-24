import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Items from '../pages/Items';
import { DataProvider } from '../state/DataContext';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

// ── Mock data ───────────────────────────────
const mockItems = [
  { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
  { id: 2, name: 'Noise Cancelling Headphones', category: 'Electronics', price: 399 },
  { id: 3, name: 'Ultra-Wide Monitor', category: 'Electronics', price: 999 },
  { id: 4, name: 'Ergonomic Chair', category: 'Furniture', price: 799 },
  { id: 5, name: 'Standing Desk', category: 'Furniture', price: 1199 }
];

// ── MSW server ─────────────────────────────
const server = setupServer(
  rest.get('/api/items', (req, res, ctx) => {
    const q = req.url.searchParams.get('q') || '';
    const page = parseInt(req.url.searchParams.get('page') || '1', 10);
    const limit = parseInt(req.url.searchParams.get('limit') || '20', 10);

    let filtered = mockItems;
    if (q) filtered = filtered.filter(item => item.name.toLowerCase().includes(q.toLowerCase()));

    const total = filtered.length;
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return res(ctx.json({ 
      data: paginated, 
      meta: { 
        currentPage: page, 
        perPage: limit, 
        totalItems: total, 
        totalPages: Math.ceil(total / limit), 
        hasNext: start + limit < total, 
        hasPrev: page > 1 
      } 
    }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// ── Helper render function ─────────────────
function renderWithProvider(ui) {
  return render(
    <MemoryRouter>
      <DataProvider>{ui}</DataProvider>
    </MemoryRouter>
  );
}

// ── Tests ─────────────────────────────────
describe('Items Page', () => {
  it('renders loading then items', async () => {
    renderWithProvider(<Items />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Laptop Pro')).toBeInTheDocument();
      expect(screen.getByText('Standing Desk')).toBeInTheDocument();
    });
  });

  it('filters items by search', async () => {
    renderWithProvider(<Items />);
    const input = screen.getByPlaceholderText(/search by name/i);
    userEvent.type(input, 'desk');
    userEvent.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Standing Desk')).toBeInTheDocument();
      expect(screen.queryByText('Laptop Pro')).not.toBeInTheDocument();
    });
  });

  it('shows empty state if no items found', async () => {
    server.use(
      rest.get('/api/items', (req, res, ctx) => {
        return res(ctx.json({ 
          data: [], 
          meta: { currentPage: 1, totalPages: 1, totalItems: 0, perPage: 20, hasNext: false, hasPrev: false } 
        }));
      })
    );

    renderWithProvider(<Items />);
    await waitFor(() => {
      expect(screen.getByText(/no items found/i)).toBeInTheDocument();
    });
  });

  it('shows error message if API fails', async () => {
    server.use(
      rest.get('/api/items', (req, res, ctx) => res(ctx.status(500), ctx.json({ message: 'Server Error' })))
    );

    renderWithProvider(<Items />);
    await waitFor(() => {
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    });
  });
});
