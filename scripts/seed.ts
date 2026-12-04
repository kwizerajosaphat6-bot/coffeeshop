import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { count } from "drizzle-orm";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "../src/db/schema";

dotenv.config({ path: ".env.local" });
dotenv.config();

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!connectionString) throw new Error("DATABASE_URL must be set.");
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.");
  }

  const pool = new Pool({ connectionString, max: 1 });
  const db = drizzle(pool, { schema });
  try {
    const hash = await bcrypt.hash(password, 12);
    await db.insert(schema.admins).values({ email, passwordHash: hash, name: "Administrator" })
      .onConflictDoNothing({ target: schema.admins.email });

    const categoryNames = ["Coffee", "Tea & Other", "Bakery", "Brunch"];
    for (const [sortOrder, name] of categoryNames.entries()) {
      await db.insert(schema.categories).values({ name, sortOrder }).onConflictDoNothing({ target: schema.categories.name });
    }

    const [productCount] = await db.select({ count: count() }).from(schema.products);
    if (productCount.count === 0) {
      const groups = await db.select().from(schema.categories);
      const categoryId = (name: string) => {
        const category = groups.find((item) => item.name === name);
        if (!category) throw new Error(`Missing menu category: ${name}`);
        return category.id;
      };
      await db.insert(schema.products).values([
        { name: "Ember Blend Espresso", description: "Chocolate, toasted almond and a hint of orange.", priceCents: 375, categoryId: categoryId("Coffee"), tags: "hot, house blend", calories: 5, prepTime: 3, isFeatured: true },
        { name: "Honey Lavender Latte", description: "Double espresso, steamed milk and house-made honey lavender syrup.", priceCents: 525, categoryId: categoryId("Coffee"), tags: "popular, hot", calories: 210, prepTime: 5, isFeatured: true },
        { name: "Oat Milk Cappuccino", description: "A balanced double shot with silky oat milk.", priceCents: 475, categoryId: categoryId("Coffee"), tags: "vegan", calories: 120, prepTime: 4 },
        { name: "Earl Grey Tea", description: "Bright bergamot and black tea, served by the pot.", priceCents: 350, categoryId: categoryId("Tea & Other"), tags: "caffeine", calories: 0, prepTime: 3 },
        { name: "Butter Croissant", description: "Three-day laminated dough, baked fresh every morning.", priceCents: 400, categoryId: categoryId("Bakery"), tags: "baked today", calories: 290, prepTime: 2, isFeatured: true },
        { name: "Banana Espresso Bread", description: "Ripe banana, dark chocolate and Ember Blend espresso.", priceCents: 425, categoryId: categoryId("Bakery"), tags: "popular", calories: 340, prepTime: 2 },
        { name: "Avocado Sourdough Toast", description: "Smashed avocado, lemon, chilli flakes and local sourdough.", priceCents: 1150, categoryId: categoryId("Brunch"), tags: "vegetarian", calories: 430, prepTime: 10 },
        { name: "Buttermilk Pancakes", description: "Three fluffy pancakes with cultured butter and maple syrup.", priceCents: 1250, categoryId: categoryId("Brunch"), tags: "vegetarian, popular", calories: 580, prepTime: 12 },
      ]);
    }

    const [staffCount] = await db.select({ count: count() }).from(schema.staff);
    if (staffCount.count === 0) {
      await db.insert(schema.staff).values([
        { name: "Maya Chen", role: "Owner / Manager", status: "Active" },
        { name: "Jordan Rivera", role: "Head Barista", status: "Active" },
        { name: "Elena Rossi", role: "Head Baker", status: "Active" },
      ]);
    }

    const [inventoryCount] = await db.select({ count: count() }).from(schema.inventory);
    if (inventoryCount.count === 0) {
      await db.insert(schema.inventory).values([
        { name: "Ember espresso blend", sku: "BEAN-001", unit: "kg", quantity: 18, lowThreshold: 8, costCents: 2400, supplier: "Ember Roastery" },
        { name: "Whole milk", sku: "DAIRY-001", unit: "L", quantity: 14, lowThreshold: 10, costCents: 180, supplier: "Green Valley Dairy" },
        { name: "Oat milk", sku: "ALT-001", unit: "L", quantity: 7, lowThreshold: 8, costCents: 325, supplier: "Pacific Oat Co." },
      ]);
    }
    console.log(`Seed complete. Admin account: ${email}`);
  } finally {
    await pool.end();
  }
}

seed().catch((error: unknown) => {
  console.error("Database seed failed:", error);
  process.exitCode = 1;
});
