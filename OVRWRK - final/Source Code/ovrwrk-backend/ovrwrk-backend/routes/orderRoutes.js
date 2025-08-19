// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/orders
router.get('/', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        Cart: {
          include: {
            CartItem: { include: { Product: true } },
            User: true,
          },
        },
      },
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// POST /api/orders (size-aware + stock decrement)
router.post('/', async (req, res) => {
  console.log('Incoming order payload:', JSON.stringify(req.body, null, 2));
  const { userId, items, amount } = req.body;

  if (!userId || !Array.isArray(items) || items.length === 0) {
    return res
        .status(400)
        .json({ error: 'userId and non-empty items[] are required' });
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const cartItems = [];

      for (let idx = 0; idx < items.length; idx++) {
        const { productId, quantity, size } = items[idx];
        const product_id = Number(productId);
        const qty = Math.max(1, Number(quantity) || 1);
        const sizeText = String(size || '').trim();

        if (!product_id || Number.isNaN(product_id)) {
          throw new Error(`Invalid or missing productId for item[${idx}]`);
        }
        if (!sizeText) {
          throw new Error(`Size is required for item[${idx}]`);
        }

        // Find Size row
        const sizeRow = await tx.size.findFirst({
          where: { size: sizeText },
          select: { size_id: true },
        });
        if (!sizeRow) {
          throw new Error(`Unknown size "${sizeText}" for product ${product_id}`);
        }

        // Find ProductSize row
        const ps = await tx.productSize.findFirst({
          where: { product_id, size_id: sizeRow.size_id },
          select: { id: true, stock: true },
        });
        if (!ps) {
          throw new Error(
              `No ProductSize mapping for product ${product_id}, size "${sizeText}"`
          );
        }
        if (ps.stock < qty) {
          throw new Error(
              `Insufficient stock for product ${product_id}, size "${sizeText}": have ${ps.stock}, need ${qty}`
          );
        }

        cartItems.push({
          productProduct_id: product_id,
          product_size_id: ps.id,
          quantity: qty,
        });
      }

      // Create cart
      const cart = await tx.cart.create({
        data: {
          user_id: Number(userId),
          status: 'PENDING',
          itemsCount: cartItems.length,
          CartItem: { create: cartItems },
        },
      });

      // Create order
      const createdOrder = await tx.order.create({
        data: {
          cart_id: cart.cart_id,
          amount: Number(amount || 0),
          paymentStatus: 'PENDING',
          orderStatus: 'PROCESSING',
        },
        include: {
          Cart: { include: { CartItem: { include: { Product: true } } } },
        },
      });

      // Decrement stock
      for (const ci of cartItems) {
        await tx.productSize.update({
          where: { id: ci.product_size_id },
          data: { stock: { decrement: ci.quantity } },
        });
      }

      return createdOrder;
    });

    res.status(201).json(order);
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(400).json({ error: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', async (req, res) => {
  const orderId = Number(req.params.id);
  try {
    const order = await prisma.order.findUnique({
      where: { order_id: orderId },
      include: {
        Cart: { include: { CartItem: { include: { Product: true } } } },
      },
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

module.exports = router;
