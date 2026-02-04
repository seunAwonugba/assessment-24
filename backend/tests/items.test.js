const request = require('supertest');
const express = require('express');
const itemsRouter = require('../src/routes/items');

// Mock fs.promises
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

const fs = require('fs').promises;

describe('Items Routes', () => {
  let app;
  let mockItems;

  beforeEach(() => {
    mockItems = [
      { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
      { id: 2, name: 'Noise Cancelling Headphones', category: 'Electronics', price: 399 },
      { id: 3, name: 'Ultra-Wide Monitor', category: 'Electronics', price: 999 },
      { id: 4, name: 'Ergonomic Chair', category: 'Furniture', price: 799 },
      { id: 5, name: 'Standing Desk', category: 'Furniture', price: 1199 }
    ];

    app = express();
    app.use(express.json());
    app.use('/api/items', itemsRouter);

    // Global error handler
    app.use((err, req, res, next) => {
      res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
    });

    fs.readFile.mockResolvedValue(JSON.stringify(mockItems));
    fs.writeFile.mockResolvedValue();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/items', () => {
    it('returns paginated items with metadata', async () => {
      const res = await request(app).get('/api/items');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      expect(res.body.data).toHaveLength(5);
      expect(res.body.meta.totalItems).toBe(5);
    });

    it('filters by search query', async () => {
      const res = await request(app).get('/api/items').query({ q: 'desk' });
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Standing Desk');
    });

    it('limits results', async () => {
      const res = await request(app).get('/api/items').query({ limit: 2 });
      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta.perPage).toBe(2);
    });

    it('returns 500 on read error', async () => {
      fs.readFile.mockRejectedValueOnce(new Error('Read error'));
      const res = await request(app).get('/api/items');
      expect(res.status).toBe(500);
      expect(res.body.message).toBe('Failed to read items data');
    });
  });

  describe('GET /api/items/:id', () => {
    it('returns item by id', async () => {
      const res = await request(app).get('/api/items/1');
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Laptop Pro');
    });

    it('returns 404 if item does not exist', async () => {
      const res = await request(app).get('/api/items/999');
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Item not found');
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).get('/api/items/abc');
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Invalid ID');
    });
  });

  describe('POST /api/items', () => {
    it('creates a new item', async () => {
      const payload = { name: 'Gaming Mouse', category: 'Electronics', price: 99 };
      const res = await request(app).post('/api/items').send(payload);
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('Gaming Mouse');
      expect(res.body.id).toBeDefined();
      expect(fs.writeFile).toHaveBeenCalledTimes(1);
    });

    it('returns 400 for missing fields', async () => {
      const res = await request(app).post('/api/items').send({ name: 'Keyboard' });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/Missing or invalid fields/);
    });

    it('returns 500 on write error', async () => {
      fs.writeFile.mockRejectedValueOnce(new Error('Write failed'));
      const res = await request(app).post('/api/items').send({ name: 'Keyboard', category: 'Electronics', price: 150 });
      expect(res.status).toBe(500);
      expect(res.body.message).toBe('Failed to write items data');
    });
  });
});
