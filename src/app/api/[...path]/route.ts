import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { ADMIN_COOKIE, createSession, currentAdmin, sessionCookieOptions } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const productSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().max(4000).default(""),
  priceCents: z.coerce.number().int().min(0).max(100000),
  categoryId: z.coerce.number().int().positive(),
  imageUrl: z.string().max(2048).default(""),
  tags: z.string().max(500).default(""),
  calories: z.coerce.number().int().min(0).max(10000).default(0),
  prepTime: z.coerce.number().int().min(1).max(240).default(5),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});
const customerSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(254).or(z.literal("")).default(""),
  phone: z.string().max(40).default(""),
  points: z.coerce.number().int().min(0).default(0),
  visits: z.coerce.number().int().min(0).default(0),
  totalSpentCents: z.coerce.number().int().min(0).default(0),
});
const staffSchema = z.object({
  name: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(100),
  email: z.string().email().max(254).or(z.literal("")).default(""),
  phone: z.string().max(40).default(""),
  hourlyRateCents: z.coerce.number().int().min(0).default(0),
  status: z.enum(["Active", "On Leave"]).default("Active"),
  hireDate: z.string().max(10).default(""),
});
const inventorySchema = z.object({
  name: z.string().trim().min(1).max(160),
  sku: z.string().trim().min(1).max(80),
  unit: z.string().max(30).default("unit"),
  quantity: z.coerce.number().int().min(0).default(0),
  lowThreshold: z.coerce.number().int().min(0).default(10),
  costCents: z.coerce.number().int().min(0).default(0),
  supplier: z.string().max(160).default(""),
});
const reservationSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(3).max(40),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  guests: z.coerce.number().int().min(1).max(12),
  notes: z.string().max(1000).default(""),
});
const messageSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(1).max(180),
  message: z.string().trim().min(1).max(5000),
});
const orderSchema = z.object({
  customerName: z.string().trim().min(1).max(160),
  customerEmail: z.string().trim().email().max(254).or(z.literal("")).default(""),
  customerPhone: z.string().max(40).default(""),
  orderType: z.enum(["Pickup", "Dine-in"]).default("Pickup"),
  notes: z.string().max(1000).default(""),
  items: z.array(z.object({
    productId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(20),
  })).min(1).max(30),
});
const orderStatuses = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"] as const;
const reservationStatuses = ["Pending", "Confirmed", "Cancelled"] as const;
const notFound = () => new ApiError("Record not found.", 404);
const badRequest = (message: string) => new ApiError(message, 400);

async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) throw new ApiError("Sign in is required.", 401);
  return admin;
}

function parseId(value?: string) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw notFound();
  return id;
}

function objectBody(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw badRequest("Request body must be an object.");
  return value as Record<string, unknown>;
}

async function parseBody(request: NextRequest) {
  try {
    return objectBody(await request.json());
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw badRequest("Request body must contain valid JSON.");
  }
}

async function findOrderItems(orderIds: number[]) {
  if (!orderIds.length) return [];
  return getDb().select().from(schema.orderItems).where(inArray(schema.orderItems.orderId, orderIds));
}

async function getOrders() {
  const db = getDb();
  const rows = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(200);
  const items = await findOrderItems(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, items: items.filter((item) => item.orderId === row.id) }));
}

async function getStats() {
  const db = getDb();
  const today = await db.select({
    revenue: sql<number>`coalesce(sum(case when ${schema.orders.status} <> 'Cancelled' then ${schema.orders.totalCents} else 0 end), 0)`,
    count: sql<number>`count(*) filter (where ${schema.orders.status} <> 'Cancelled')`,
  }).from(schema.orders).where(sql`date(${schema.orders.createdAt}) = current_date`);
  const total = await db.select({
    revenue: sql<number>`coalesce(sum(case when ${schema.orders.status} = 'Completed' then ${schema.orders.totalCents} else 0 end), 0)`,
    count: sql<number>`count(*)`,
    average: sql<number>`coalesce(avg(${schema.orders.totalCents}) filter (where ${schema.orders.status} = 'Completed'), 0)`,
  }).from(schema.orders);
  const pending = await db.select().from(schema.orders).where(inArray(schema.orders.status, ["Pending", "Preparing", "Ready"])).orderBy(desc(schema.orders.createdAt)).limit(5);
  const lowStock = await db.select().from(schema.inventory).where(sql`${schema.inventory.quantity} <= ${schema.inventory.lowThreshold}`).orderBy(asc(schema.inventory.quantity));
  const topItems = await db.select({
    name: schema.orderItems.productName,
    qty: sql<number>`sum(${schema.orderItems.quantity})`,
    revenue: sql<number>`sum(${schema.orderItems.quantity} * ${schema.orderItems.unitPriceCents})`,
  }).from(schema.orderItems).groupBy(schema.orderItems.productName).orderBy(sql`sum(${schema.orderItems.quantity}) desc`).limit(5);
  const days = await db.select({
    date: sql<string>`to_char(${schema.orders.createdAt}::date, 'YYYY-MM-DD')`,
    revenue: sql<number>`coalesce(sum(case when ${schema.orders.status} <> 'Cancelled' then ${schema.orders.totalCents} else 0 end), 0)`,
    orders: sql<number>`count(*) filter (where ${schema.orders.status} <> 'Cancelled')`,
  }).from(schema.orders).where(gte(schema.orders.createdAt, sql`current_date - interval '6 days'`))
    .groupBy(sql`${schema.orders.createdAt}::date`).orderBy(asc(sql`${schema.orders.createdAt}::date`));
  const reservationsToday = await db.select({ count: sql<number>`count(*)` }).from(schema.reservations)
    .where(sql`${schema.reservations.date} = current_date::text and ${schema.reservations.status} <> 'Cancelled'`);
  const [productCount, customerCount, unreadMessages, pendingCount] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(schema.products),
    db.select({ count: sql<number>`count(*)` }).from(schema.customers),
    db.select({ count: sql<number>`count(*)` }).from(schema.messages).where(eq(schema.messages.isRead, false)),
    db.select({ count: sql<number>`count(*)` }).from(schema.orders).where(inArray(schema.orders.status, ["Pending", "Preparing", "Ready"])),
  ]);
  const dayMap = new Map(days.map((day) => [day.date, day]));
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const day = dayMap.get(key);
    return {
      label: date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      revenue: Number(day?.revenue || 0),
      orders: Number(day?.orders || 0),
    };
  });
  return {
    revenueToday: Number(today[0]?.revenue || 0),
    ordersToday: Number(today[0]?.count || 0),
    pendingCount: Number(pendingCount[0]?.count || 0),
    reservationsToday: Number(reservationsToday[0]?.count || 0),
    lowStockCount: lowStock.length,
    lowStock,
    totalRevenue: Number(total[0]?.revenue || 0),
    totalOrders: Number(total[0]?.count || 0),
    avgOrder: Math.round(Number(total[0]?.average || 0)),
    days: lastSevenDays,
    topItems: topItems.map((item) => ({ ...item, qty: Number(item.qty), revenue: Number(item.revenue) })),
    productCount: Number(productCount[0]?.count || 0),
    customerCount: Number(customerCount[0]?.count || 0),
    unreadMessages: Number(unreadMessages[0]?.count || 0),
    pendingOrders: pending.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      orderType: order.orderType,
      totalCents: order.totalCents,
      status: order.status,
    })),
  };
}

async function handleGet(request: NextRequest, path: string[]) {
  const [resource] = path;
  const admin = await currentAdmin();

  if (resource === "auth" && path[1] === "session") {
    return admin ? NextResponse.json({ admin }) : NextResponse.json({ admin: null }, { status: 401 });
  }
  const db = getDb();
  if (resource === "categories") return NextResponse.json(await db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)));
  if (resource === "products") {
    const rows = await db.select({
      id: schema.products.id,
      name: schema.products.name,
      description: schema.products.description,
      priceCents: schema.products.priceCents,
      categoryId: schema.products.categoryId,
      categoryName: schema.categories.name,
      imageUrl: schema.products.imageUrl,
      tags: schema.products.tags,
      calories: schema.products.calories,
      prepTime: schema.products.prepTime,
      isAvailable: schema.products.isAvailable,
      isFeatured: schema.products.isFeatured,
    }).from(schema.products).innerJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
      .where(admin ? undefined : eq(schema.products.isAvailable, true)).orderBy(asc(schema.categories.sortOrder), asc(schema.products.name));
    return NextResponse.json(rows);
  }
  if (resource === "staff") {
    return NextResponse.json(await db.select().from(schema.staff)
      .where(admin ? undefined : eq(schema.staff.status, "Active")).orderBy(asc(schema.staff.name)));
  }
  await requireAdmin();
  if (resource === "stats") return NextResponse.json(await getStats());
  if (resource === "orders") return NextResponse.json(await getOrders());
  if (resource === "inventory") return NextResponse.json(await db.select().from(schema.inventory).orderBy(asc(schema.inventory.name)));
  if (resource === "customers") return NextResponse.json(await db.select().from(schema.customers).orderBy(desc(schema.customers.points), asc(schema.customers.name)));
  if (resource === "reservations") return NextResponse.json(await db.select().from(schema.reservations).orderBy(desc(schema.reservations.date), asc(schema.reservations.time)));
  if (resource === "messages") return NextResponse.json(await db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)));
  throw notFound();
}

async function handleLogin(request: NextRequest) {
  const body = await parseBody(request);
  const input = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(200) }).parse(body);
  const [admin] = await getDb().select().from(schema.admins).where(eq(schema.admins.email, input.email.toLowerCase())).limit(1);
  if (!admin || !(await bcrypt.compare(input.password, admin.passwordHash))) {
    throw new ApiError("Email or password is incorrect.", 401);
  }
  const token = await createSession({ id: admin.id, email: admin.email, name: admin.name });
  const response = NextResponse.json({ admin: { id: admin.id, email: admin.email, name: admin.name } });
  response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions());
  return response;
}

async function handleCreate(request: NextRequest, path: string[]) {
  const [resource] = path;
  if (resource === "auth" && path[1] === "login") return handleLogin(request);
  if (resource === "auth" && path[1] === "logout") {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
    return response;
  }
  const body = await parseBody(request);
  const db = getDb();
  if (resource === "reservations") {
    const input = reservationSchema.parse(body);
    const requestedDate = new Date(`${input.date}T00:00:00.000Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (Number.isNaN(requestedDate.getTime()) || requestedDate.toISOString().slice(0, 10) !== input.date || requestedDate < today) {
      throw badRequest("Choose a valid date that is not in the past.");
    }
    const [row] = await db.insert(schema.reservations).values(input).returning();
    return NextResponse.json(row, { status: 201 });
  }
  if (resource === "messages") {
    const input = messageSchema.parse(body);
    const [row] = await db.insert(schema.messages).values(input).returning();
    return NextResponse.json(row, { status: 201 });
  }
  if (resource === "orders") {
    const input = orderSchema.parse(body);
    const [row] = await db.transaction(async (tx) => {
      const requestedIds = [...new Set(input.items.map((item) => item.productId))];
      const products = await tx.select().from(schema.products)
        .where(and(inArray(schema.products.id, requestedIds), eq(schema.products.isAvailable, true)));
      if (products.length !== requestedIds.length) throw badRequest("One or more menu items are no longer available.");
      const productById = new Map(products.map((product) => [product.id, product]));
      const lineItems = input.items.map((item) => {
        const product = productById.get(item.productId);
        if (!product) throw badRequest("One or more menu items are no longer available.");
        return { product, quantity: item.quantity };
      });
      const subtotalCents = lineItems.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0);
      const orderNumber = `EO${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
      const [order] = await tx.insert(schema.orders).values({
        orderNumber,
        customerName: input.customerName,
        customerEmail: input.customerEmail.toLowerCase(),
        customerPhone: input.customerPhone,
        orderType: input.orderType,
        notes: input.notes,
        subtotalCents,
        taxCents: 0,
        totalCents: subtotalCents,
      }).returning();
      await tx.insert(schema.orderItems).values(lineItems.map(({ product, quantity }) => ({
        orderId: order.id,
        productId: product.id,
        productName: product.name,
        quantity,
        unitPriceCents: product.priceCents,
      })));
      if (input.customerEmail) {
        await tx.insert(schema.customers).values({
          email: input.customerEmail.toLowerCase(),
          name: input.customerName,
          phone: input.customerPhone,
          points: Math.floor(subtotalCents / 100),
          visits: 1,
          totalSpentCents: subtotalCents,
        }).onConflictDoUpdate({
          target: schema.customers.email,
          set: {
            name: input.customerName,
            phone: input.customerPhone,
            points: sql`${schema.customers.points} + ${Math.floor(subtotalCents / 100)}`,
            visits: sql`${schema.customers.visits} + 1`,
            totalSpentCents: sql`${schema.customers.totalSpentCents} + ${subtotalCents}`,
          },
        });
      }
      return [order];
    });
    return NextResponse.json({ ...row, items: input.items }, { status: 201 });
  }

  await requireAdmin();
  if (resource === "products") {
    const input = productSchema.parse(body);
    const [row] = await db.insert(schema.products).values(input).returning();
    return NextResponse.json(row, { status: 201 });
  }
  if (resource === "customers") {
    const input = customerSchema.parse(body);
    const [row] = await db.insert(schema.customers).values({ ...input, email: input.email.toLowerCase() || null }).returning();
    return NextResponse.json(row, { status: 201 });
  }
  if (resource === "staff") {
    const input = staffSchema.parse(body);
    const [row] = await db.insert(schema.staff).values(input).returning();
    return NextResponse.json(row, { status: 201 });
  }
  if (resource === "inventory") {
    const input = inventorySchema.parse(body);
    const [row] = await db.insert(schema.inventory).values(input).returning();
    return NextResponse.json(row, { status: 201 });
  }
  throw notFound();
}

async function handlePatch(request: NextRequest, path: string[]) {
  await requireAdmin();
  const [resource, value] = path;
  const id = parseId(value);
  const body = await parseBody(request);
  const db = getDb();

  if (resource === "products") {
    const input = productSchema.partial().parse(body);
    const [row] = await db.update(schema.products).set(input).where(eq(schema.products.id, id)).returning();
    if (!row) throw notFound();
    return NextResponse.json(row);
  }
  if (resource === "customers") {
    const input = customerSchema.partial().parse(body);
    const update = { ...input, ...(input.email === undefined ? {} : { email: input.email.toLowerCase() || null }) };
    const [row] = await db.update(schema.customers).set(update).where(eq(schema.customers.id, id)).returning();
    if (!row) throw notFound();
    return NextResponse.json(row);
  }
  if (resource === "staff") {
    const [row] = await db.update(schema.staff).set(staffSchema.partial().parse(body)).where(eq(schema.staff.id, id)).returning();
    if (!row) throw notFound();
    return NextResponse.json(row);
  }
  if (resource === "inventory") {
    const [row] = await db.update(schema.inventory).set(inventorySchema.partial().parse(body)).where(eq(schema.inventory.id, id)).returning();
    if (!row) throw notFound();
    return NextResponse.json(row);
  }
  if (resource === "reservations") {
    const input = z.object({ status: z.enum(reservationStatuses) }).strict().parse(body);
    const [row] = await db.update(schema.reservations).set(input).where(eq(schema.reservations.id, id)).returning();
    if (!row) throw notFound();
    return NextResponse.json(row);
  }
  if (resource === "messages") {
    const input = z.object({ isRead: z.boolean() }).strict().parse(body);
    const [row] = await db.update(schema.messages).set(input).where(eq(schema.messages.id, id)).returning();
    if (!row) throw notFound();
    return NextResponse.json(row);
  }
  if (resource === "orders") {
    const input = z.object({ status: z.enum(orderStatuses) }).strict().parse(body);
    const [row] = await db.update(schema.orders).set(input).where(eq(schema.orders.id, id)).returning();
    if (!row) throw notFound();
    const items = await findOrderItems([id]);
    return NextResponse.json({ ...row, items });
  }
  throw notFound();
}

async function handleDelete(path: string[]) {
  await requireAdmin();
  const [resource, value] = path;
  const id = parseId(value);
  const table = {
    products: schema.products,
    customers: schema.customers,
    staff: schema.staff,
    inventory: schema.inventory,
    reservations: schema.reservations,
    messages: schema.messages,
    orders: schema.orders,
  }[resource];
  if (!table) throw notFound();
  const [row] = await getDb().delete(table).where(eq(table.id, id)).returning({ id: table.id });
  if (!row) throw notFound();
  return NextResponse.json({ ok: true });
}

async function respond(operation: () => Promise<NextResponse>) {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "Invalid input." }, { status: 400 });
    }
    console.error("API request failed:", error);
    return NextResponse.json({ error: "The request could not be completed." }, { status: 500 });
  }
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return respond(async () => handleGet(request, (await context.params).path));
}

export async function POST(request: NextRequest, context: RouteContext) {
  return respond(async () => handleCreate(request, (await context.params).path));
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return respond(async () => handlePatch(request, (await context.params).path));
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  return respond(async () => handleDelete((await context.params).path));
}
