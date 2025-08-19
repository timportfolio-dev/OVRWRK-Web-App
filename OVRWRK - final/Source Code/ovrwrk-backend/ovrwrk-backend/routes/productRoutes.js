const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/products?search=hoodie&cat=106
router.get('/', async (req, res) => {
  const { search, cat } = req.query;

  try {
    const whereClause = {};

    if (search && search.trim() !== "") {
      whereClause.name = {
        contains: search.trim(),
      };
    }

    if (cat && !isNaN(cat)) {
      whereClause.category_id = parseInt(cat, 10);
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        Category: true,
        ProductSize: {
          include: {
            Size: true,
          },
        },
      },
    });

    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: err.message });
  }
});


// GET /api/products/:id
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const product = await prisma.product.findUnique({
      where: { product_id: id },
      include: {
        Category: true,
        ProductSize: {
          include: {
            Size: true,
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products (Admin only)
router.post('/', async (req, res) => {
  const { name, price, categoryId, sizeIds, description, imageUrl } = req.body;

  try {
    const product = await prisma.product.create({
      data: {
        name,
        price,
        description,
        imageUrl,
        category_id: categoryId,
        ProductSize: {
          create: sizeIds.map((sizeId) => ({
            size_id: sizeId,
          })),
        },
      },
      include: {
        Category: true,
        ProductSize: {
          include: {
            Size: true,
          },
        },
      },
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/products/:id (Update a product)
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, categoryId, sizeIds, description, imageUrl } = req.body;

  try {
    const updatedProduct = await prisma.product.update({
      where: { product_id: id },
      data: {
        name,
        price,
        description,
        imageUrl,
        category_id: categoryId,
        ProductSize: {
          deleteMany: {}, // Remove old sizes
          create: sizeIds.map((sizeId) => ({
            size_id: sizeId,
          })),
        },
      },
      include: {
        ProductSize: true,
      },
    });

    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    // Delete ProductSize links first
    await prisma.productSize.deleteMany({
      where: { product_id: id },
    });

    // Then delete the product
    await prisma.product.delete({
      where: { product_id: id },
    });

    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
