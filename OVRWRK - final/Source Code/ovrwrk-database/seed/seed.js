// seed.js — demo catalog for Product, Size, ProductSize (+Categories, Promotions, Users)
const path = require("path");
const fs = require("fs");
const fse = require("fs-extra");
const bcrypt = require("bcryptjs");

// Use ONE of these based on your Prisma generator config:
const { PrismaClient } = require("./generated/prisma");   // if generator.output = "../generated/prisma"
// const { PrismaClient } = require("@prisma/client");    // if using default @prisma/client

const prisma = new PrismaClient();

function mimeFromName(name) {
  const ext = path.extname(name).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  return "application/octet-stream";
}

/* ----------------------- CATEGORIES ----------------------- */
async function seedCategories() {
  const categories = [
    { category_id: 100, name: "Shirt" },
    { category_id: 101, name: "T-Shirts" },
    { category_id: 102, name: "Jeans" },
    { category_id: 103, name: "Top" },
    { category_id: 104, name: "Frock" },
    { category_id: 105, name: "Socks" },
    { category_id: 106, name: "Shoes" },
    { category_id: 107, name: "Sweat Shirt" },
    { category_id: 108, name: "Lowers" },
    { category_id: 109, name: "Jacket" },
    { category_id: 110, name: "Gloves" },
    { category_id: 111, name: "Accessories" }, // sunglasses, caps, balaclava
  ];
  for (const c of categories) {
    await prisma.category.upsert({
      where: { category_id: c.category_id },
      update: { name: c.name },
      create: c,
    });
  }
}

/* ----------------------- SIZES ---------------------------- */
async function seedSizes() {
  const sizes = [
    { code: "S",  name: "Small" },
    { code: "M",  name: "Medium" },
    { code: "L",  name: "Large" },
    { code: "XL", name: "Extra Large" },
    { code: "XXL",name: "XX Large" },
    { code: "OS", name: "Oversized" },
    { code: "7",  name: "Shoe US 7" },
    { code: "8",  name: "Shoe US 8" },
    { code: "9",  name: "Shoe US 9" },
    { code: "10", name: "Shoe US 10" },
    { code: "11", name: "Shoe US 11" },
  ];
  for (const s of sizes) {
    await prisma.size.upsert({
      where: { code: s.code },   // UNIQUE on `code`
      update: { name: s.name },
      create: s,
    });
  }
}

// When creating ProductSize rows, build a code->size_id map:
//const sizeMap = Object.fromEntries(
//  (await prisma.size.findMany({ select: { code: true, size_id: true } }))
//    .map(s => [s.code, s.size_id])
//);

/* ----------------------- PRODUCTS ------------------------ */
async function seedProducts() {
  const items = [
    {
      product_id: 10001,
      category_id: 111,
      name: "Neon City Reflective Shades",
      description: "Urban blue-mirror sunglasses with bold, reflective lenses.",
      price: 32,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/1863356/pexels-photo-1863356.jpeg?_gl=1*6mi352*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMwOTYkajYwJGwwJGgw"
    },
    {
      product_id: 10002,
      category_id: 101,
      name: "Cyber Night Graphic Tee",
      description: "Oversized black tee with futuristic cyberpunk print. Neon highlights pop.",
      price: 27,
      promotion_id: 2002,
      imageUrl: "https://images.pexels.com/photos/30866307/pexels-photo-30866307.jpeg?_gl=1*1kdypdh*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMyMjckajQ4JGwwJGgw"
    },
    {
      product_id: 10003,
      category_id: 106,
      name: "Retro Hi-Top Sneakers",
      description: "Classic hi-top sneakers with pastel accents for casual or dressy looks.",
      price: 84,
      promotion_id: 2001,
      imageUrl: "https://images.pexels.com/photos/25747104/pexels-photo-25747104.jpeg?_gl=1*1kdypdh*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMyMjckajQ4JGwwJGgw"
    },
    {
      product_id: 10004,
      category_id: 101,
      name: "Kitty Cloud Graphic Tee",
      description: "Playful white graphic tee with cartoon print. Premium cotton, ideal daily.",
      price: 25,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/24287025/pexels-photo-24287025.jpeg?_gl=1*74gdnf*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMzNDckajU2JGwwJGgw"
    },
    {
      product_id: 10005,
      category_id: 107,
      name: "Palace Logo Hoodie",
      description: "Black hoodie with Palace logo and athletic stripes. Fleece-lined warmth.",
      price: 59,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/1445454/pexels-photo-1445454.jpeg?_gl=1*1ylyy31*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMwMDAkajM4JGwwJGgw"
    },
    {
      product_id: 10006,
      category_id: 111,
      name: "Bubblegum Corduroy Cap",
      description: "Soft pink corduroy cap with adjustable back. Adds a playful pop.",
      price: 24,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/2901918/pexels-photo-2901918.jpeg?_gl=1*1kdypdh*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMyMjckajQ4JGwwJGgw"
    },
    {
      product_id: 10007,
      category_id: 109,
      name: "Lilac Rebel Duster Coat",
      description: "Light purple oversized duster coat for bold personalities. Statement piece.",
      price: 98,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/794432/pexels-photo-794432.jpeg?_gl=1*74gdnf*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMzNDckajU2JGwwJGgw"
    },
    {
      product_id: 10008,
      category_id: 111,
      name: "Ribbed Knit Balaclava",
      description: "Bold red knit balaclava for festival style or cold layering.",
      price: 18,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/15901083/pexels-photo-15901083.jpeg?_gl=1*74gdnf*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMzNDckajU2JGwwJGgw"
    },
    {
      product_id: 10009,
      category_id: 108,
      name: "Venice Vibes Crew Shorts",
      description: "Lightweight, easy-fit shorts with colorful retro flair. Great for summer.",
      price: 29,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/7335436/pexels-photo-7335436.jpeg?_gl=1*1kdypdh*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMyMjckajQ4JGwwJGgw"
    },
    {
      product_id: 10010,
      category_id: 101,
      name: "Classic Logo Dress",
      description: "Red oversized t-shirt dress with a bold graphic logo. Cool everyday wear.",
      price: 38,
      promotion_id: null,
      imageUrl: "https://images.pexels.com/photos/1891724/pexels-photo-1891724.jpeg?_gl=1*6mi352*_ga*ODE5ODczMzk2LjE3NTQwNzU4NzE.*_ga_8JE65Q40S6*czE3NTQyNDIxMjYkbzQkZzEkdDE3NTQyNDMwOTYkajYwJGwwJGgw"
    }
  ];

  for (const p of items) {
    await prisma.product.upsert({
      where: { product_id: p.product_id },
      update: {
        category_id: p.category_id,
        name: p.name,
        description: p.description,
        price: p.price,
        promotion_id: p.promotion_id,
        imageUrl: p.imageUrl,
      },
      create: {
        product_id: p.product_id,
        category_id: p.category_id,
        name: p.name,
        description: p.description,
        price: p.price,
        promotion_id: p.promotion_id,
        imageUrl: p.imageUrl,
      },
    });
  }
}

/* ----------------------- PRODUCT SIZES ------------------- */
async function seedProductSizes() {

    const sizes = await prisma.size.findMany({
    select: { code: true, size_id: true },
  });

  // Build code -> size_id map so we don't care what the actual IDs are
  const sizeMap = Object.fromEntries(sizes.map(s => [s.code, s.size_id]));

  const plan = [
    { product_id: 10001, entries: [{ code: "OS", qty: 12 }] },

    { product_id: 10002, entries: [
      { code: "S", qty: 2 }, { code: "M", qty: 3 }, { code: "L", qty: 2 }, { code: "XL", qty: 1 },
    ]},

    { product_id: 10003, entries: [
      { code: "7", qty: 3 }, { code: "8", qty: 6 }, { code: "9", qty: 6 }, { code: "10", qty: 2 },
    ]},

    { product_id: 10004, entries: [
      { code: "S", qty: 3 }, { code: "M", qty: 3 }, { code: "L", qty: 3 }, { code: "XL", qty: 1 },
    ]},

    { product_id: 10005, entries: [
      { code: "S", qty: 1 }, { code: "M", qty: 2 }, { code: "L", qty: 2 }, { code: "XL", qty: 1 }, { code: "XXL", qty: 1 },
    ]},

    { product_id: 10006, entries: [{ code: "OS", qty: 20 }] },

    { product_id: 10007, entries: [
      { code: "S", qty: 1 }, { code: "M", qty: 3 }, { code: "L", qty: 1 },
    ]},

    { product_id: 10008, entries: [{ code: "OS", qty: 15 }] },

    { product_id: 10009, entries: [
      { code: "S", qty: 2 }, { code: "M", qty: 3 }, { code: "L", qty: 3 }, { code: "XL", qty: 1 },
    ]},

    { product_id: 10010, entries: [
      { code: "S", qty: 3 }, { code: "M", qty: 5 }, { code: "L", qty: 3 },
    ]},
  ];

  for (const row of plan) {
    for (const { code, qty } of row.entries) {
      const size_id = sizeMap[code];
      if (!size_id) throw new Error(`Unknown size code '${code}' (seedSizes must run first)`);

      await prisma.productSize.upsert({
        where: { product_id_size_id: { product_id: row.product_id, size_id } },
        update: { stock: qty },
        create: { product_id: row.product_id, size_id, stock: qty },
      });
    }
  }
}


/* ----------------------- PROMOTIONS (optional) ---------- */
async function seedPromotions() {
  const promotions = [
    { promotion_id: 2001, description: "Summer Sale — 10% off Footwear",  discount: 0.10,
      effectiveOn: new Date("2025-07-01T00:00:00.000Z"), expiresOn: new Date("2025-08-31T23:59:59.000Z") },
    { promotion_id: 2002, description: "Back to School — 15% off Tees",   discount: 0.15,
      effectiveOn: new Date("2025-08-01T00:00:00.000Z"), expiresOn: new Date("2025-09-15T23:59:59.000Z") },
  ];
  for (const p of promotions) {
    await prisma.promotion.upsert({
      where: { promotion_id: p.promotion_id },
      update: p,
      create: p,
    });
  }
  // Assign to some products (optional)
  await prisma.product.update({ where: { product_id: 10003 }, data: { promotion_id: 2001 } }); // sneakers
  await prisma.product.update({ where: { product_id: 10002 }, data: { promotion_id: 2002 } }); // tee
}

/* ----------------------- USERS (same style as before) --- */
async function seedUsers() {
  const users = [
    {
      name: "DemoUser1", email: "demo.user1@example.com",
      streetNumber: "1385", streetName: "Woodroff Ave", city: "Ottawa", province: "ON", zip: "K2G 1V8",
      passwordPlain: "Passw0rd!", rewardPoints: 100,
    },
    {
      name: "ac123", email: "ac@algonquinlive.com",
      streetNumber: "1385", streetName: "Woodroff Ave", city: "Ottawa", province: "ON", zip: "K2G 1V8",
      passwordPlain: "Passw0rd!", rewardPoints: 80,
    },
    {
      name: "Gagan Sangha", email: "sang0084@algonquinlive.com",
      streetNumber: "88", streetName: "Bank St", city: "Ottawa", province: "ON", zip: "K1P 5N2",
      passwordPlain: "Passw0rd!", rewardPoints: 60,
    },
  ];
  for (const u of users) {
    const hashed = await bcrypt.hash(u.passwordPlain, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name, streetNumber: u.streetNumber, streetName: u.streetName, city: u.city,
        province: u.province, zip: u.zip, password: hashed, rewardPoints: u.rewardPoints ?? 0,
      },
      create: {
        name: u.name, email: u.email, streetNumber: u.streetNumber, streetName: u.streetName, city: u.city,
        province: u.province, zip: u.zip, password: hashed, rewardPoints: u.rewardPoints ?? 0,
      },
    });
  }
}

/* ----------------------- MAIN --------------------------- */
async function main() {
  await seedCategories();
  await seedSizes();
  await seedProducts();
  await seedProductSizes();
  await seedPromotions(); 
  await seedUsers();     
  console.log("Seeding complete: Categories, Sizes, Products (+images), ProductSize, Promotions, Users.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
