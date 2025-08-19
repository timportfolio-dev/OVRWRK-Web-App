const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/categories - get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/categories/:id/products - get all products for a specific category
router.get('/:id/products', async (req, res) => {
  const categoryId = parseInt(req.params.id);
  try {
    const products = await prisma.product.findMany({
      where: {  category_id: categoryId },
      include: {  ProductSize: true, CartItem: true,Promotion: true },
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
