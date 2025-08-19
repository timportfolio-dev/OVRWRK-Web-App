const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/sizes - get all sizes
router.get('/', async (req, res) => {
  try {
    const sizes = await prisma.size.findMany();
    res.json(sizes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
