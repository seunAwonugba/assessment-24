const express = require('express');
const fs = require('fs').promises;          // ← consistent with items.js
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');

// In-memory cache
let cachedStats = null;
let lastMtimeMs = 0;  // We'll compare against this

// Helper: Get stats, recompute only if file changed
async function computeOrGetStats() {
  try {
    // Cheap stat check first
    const fileStats = await fs.stat(DATA_PATH);
    const currentMtimeMs = fileStats.mtimeMs;

    // Recompute only if file is newer or cache is empty
    if (!cachedStats || currentMtimeMs > lastMtimeMs) {
      const raw = await fs.readFile(DATA_PATH, 'utf8');
      const items = JSON.parse(raw);

      // Handle empty array safely
      const total = items.length;
      const sum = items.reduce((acc, cur) => acc + cur.price, 0);
      const averagePrice = total > 0 ? sum / total : 0;

      cachedStats = {
        total,
        averagePrice: Number(averagePrice.toFixed(2)), // ← nicer output, optional
      };

      lastMtimeMs = currentMtimeMs;
    }

    return cachedStats;
  } catch (err) {
    // Wrap error for better handling
    const error = new Error('Failed to load or compute stats');
    error.status = 500;
    error.originalError = err;
    throw error;
  }
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const stats = await computeOrGetStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;