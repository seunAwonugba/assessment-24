const express = require('express');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

const router = express.Router();

const DATA_PATH = path.join(process.cwd(), 'data', 'items.json');

let cachedStats = null;
let cacheValid = false;

function computeStats(items) {
  return {
    total: items.length,
    averagePrice:
      items.length === 0
        ? 0
        : items.reduce((acc, cur) => acc + cur.price, 0) / items.length,
  };
}

// Watch safely
if (fs.existsSync(DATA_PATH)) {
  fs.watch(DATA_PATH, () => {
    cacheValid = false;
  });
}

router.get('/', async (req, res, next) => {
  try {
    if (cacheValid && cachedStats) {
      return res.json(cachedStats);
    }

    const raw = await fsp.readFile(DATA_PATH, 'utf-8');
    const items = JSON.parse(raw);

    cachedStats = computeStats(items);
    cacheValid = true;

    res.json(cachedStats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
