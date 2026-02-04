const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Helper - read items
async function readItems() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    throw Object.assign(new Error('Failed to read items data'), { status: 500 });
  }
}

// Helper - write items
async function writeItems(items) {
  try {
    await fs.writeFile(DATA_PATH, JSON.stringify(items, null, 2), 'utf8');
  } catch (err) {
    throw Object.assign(new Error('Failed to write items data'), { status: 500 });
  }
}

// GET /api/items?page=1&limit=20&q=pro
router.get('/', async (req, res, next) => {
  try {
    const data = await readItems();

    // ── Query params ─────────────────────────────────────
    const page   = Math.max(1, parseInt(req.query.page  || 1, 10));
    const limit  = Math.max(1, Math.min(100, parseInt(req.query.limit || 20, 10))); // cap at 100
    const q      = (req.query.q || '').trim().toLowerCase();

    // ── Filter (search by name) ──────────────────────────
    let filtered = data;
    if (q) {
      filtered = data.filter(item => 
        item.name.toLowerCase().includes(q)
      );
    }

    // ── Pagination ───────────────────────────────────────
    const total = filtered.length;
    const skip  = (page - 1) * limit;
    const paginated = filtered.slice(skip, skip + limit);

    // ── Metadata for frontend ────────────────────────────
    const meta = {
      currentPage: page,
      perPage:     limit,
      totalItems:  total,
      totalPages:  Math.ceil(total / limit) || 1,
      hasNext:     skip + limit < total,
      hasPrev:     page > 1,
    };

    res.json({
      data: paginated,
      meta,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id  (unchanged)
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readItems();
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      const err = new Error('Invalid ID');
      err.status = 400;
      throw err;
    }

    const item = data.find(i => i.id === id);
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items  (unchanged, but added minor cleanup)
router.post('/', async (req, res, next) => {
  try {
    const newItem = req.body;

    if (!newItem.name || !newItem.category || typeof newItem.price !== 'number') {
      const err = new Error('Missing or invalid fields: name, category, price');
      err.status = 400;
      throw err;
    }

    const data = await readItems();

    const item = {
      id: Date.now(),  // note: in real apps → use uuid
      name: newItem.name.trim(),
      category: newItem.category.trim(),
      price: newItem.price,
      ...newItem,      // allow extra fields (careful in prod)
    };

    data.push(item);
    await writeItems(data);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;