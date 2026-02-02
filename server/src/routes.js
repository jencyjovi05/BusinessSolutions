import { Router } from "express";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

// Test database connection on startup
prisma.$connect()
  .then(() => console.log('✅ Database connected successfully'))
  .catch((err) => {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  });

const router = Router();

const decimalSchema = z.number().nonnegative();
const intSchema = z.number().int().nonnegative();
const dateSchema = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid date");

const handle = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const toCurrency = (value) => Number.parseFloat(value?.toString() ?? "0") || 0;

// Formatters to strip Prisma Decimal objects
const formatProduct = (product) => ({
  id: product.id,
  name: product.name,
  price: toCurrency(product.price),
});

const formatSale = (sale) => ({
  id: sale.id,
  productId: sale.productId,
  date: sale.date,
  quantity: sale.quantity,
  unitPrice: toCurrency(sale.unitPrice),
  saleValue: toCurrency(sale.unitPrice) * sale.quantity,
  createdAt: sale.createdAt,
});

const formatCost = (cost) => ({
  id: cost.id,
  date: cost.date,
  fixedCost: toCurrency(cost.fixedCost),
  variableCost: toCurrency(cost.variableCost),
  totalCost: toCurrency(cost.fixedCost) + toCurrency(cost.variableCost),
  createdAt: cost.createdAt,
});

// Products
router.post(
  "/products",
  handle(async (req, res) => {
    const payload = z
      .object({
        name: z.string().trim().min(1),
        price: decimalSchema,
      })
      .parse(req.body);

    const created = await prisma.product.create({
      data: {
        name: payload.name,
        price: payload.price,
      },
    });

    res.status(201).json(formatProduct(created));
  }),
);

router.get(
  "/products",
  handle(async (_req, res) => {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(products.map(formatProduct));
  }),
);

// Targets
router.post(
  "/targets",
  handle(async (req, res) => {
    const payload = z
      .object({
        productId: intSchema.positive(),
        targetQuantity: intSchema,
      })
      .parse(req.body);

    const product = await prisma.product.findUnique({ where: { id: payload.productId } });
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const created = await prisma.target.create({
      data: {
        productId: payload.productId,
        targetQuantity: payload.targetQuantity,
      },
      include: { product: true },
    });

    const targetValue = toCurrency(created.product.price) * created.targetQuantity;
    res.status(201).json({
      id: created.id,
      productId: created.productId,
      targetQuantity: created.targetQuantity,
      targetValue,
      product: formatProduct(created.product),
      createdAt: created.createdAt,
    });
  }),
);

router.get(
  "/targets",
  handle(async (_req, res) => {
    const targets = await prisma.target.findMany({
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      targets.map((t) => ({
        id: t.id,
        productId: t.productId,
        targetQuantity: t.targetQuantity,
        targetValue: toCurrency(t.product.price) * t.targetQuantity,
        product: formatProduct(t.product),
        createdAt: t.createdAt,
      })),
    );
  }),
);

// Sales
router.post(
  "/sales",
  handle(async (req, res) => {
    const payload = z
      .object({
        productId: intSchema.positive(),
        date: dateSchema,
        quantity: intSchema.positive(),
        unitPrice: decimalSchema.optional(),
      })
      .parse(req.body);

    const product = await prisma.product.findUnique({ where: { id: payload.productId } });
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const unitPrice = payload.unitPrice ?? toCurrency(product.price);

    const created = await prisma.sale.create({
      data: {
        productId: payload.productId,
        date: new Date(payload.date),
        quantity: payload.quantity,
        unitPrice,
      },
      include: { product: true },
    });

    res.status(201).json({
      ...formatSale(created),
      product: formatProduct(created.product),
    });
  }),
);

router.get(
  "/sales",
  handle(async (req, res) => {
    const query = z
      .object({
        productId: z.coerce.number().int().positive().optional(),
        startDate: dateSchema.optional(),
        endDate: dateSchema.optional(),
      })
      .parse(req.query);

    const dateFilter =
      query.startDate || query.endDate
        ? {
            gte: query.startDate ? new Date(query.startDate) : undefined,
            lte: query.endDate ? new Date(query.endDate) : undefined,
          }
        : undefined;

    const sales = await prisma.sale.findMany({
      where: {
        productId: query.productId,
        date: dateFilter,
      },
      include: { product: true },
      orderBy: { date: "desc" },
    });

    res.json(
      sales.map((s) => ({
        ...formatSale(s),
        product: formatProduct(s.product),
      })),
    );
  }),
);

// Costs
router.post(
  "/costs",
  handle(async (req, res) => {
    const payload = z
      .object({
        date: dateSchema,
        fixedCost: decimalSchema,
        variableCost: decimalSchema,
      })
      .parse(req.body);

    const created = await prisma.cost.create({
      data: {
        date: new Date(payload.date),
        fixedCost: payload.fixedCost,
        variableCost: payload.variableCost,
      },
    });

    res.status(201).json(formatCost(created));
  }),
);

router.get(
  "/costs",
  handle(async (req, res) => {
    const query = z
      .object({
        startDate: dateSchema.optional(),
        endDate: dateSchema.optional(),
      })
      .parse(req.query);

    const dateFilter =
      query.startDate || query.endDate
        ? {
            gte: query.startDate ? new Date(query.startDate) : undefined,
            lte: query.endDate ? new Date(query.endDate) : undefined,
          }
        : undefined;

    const costs = await prisma.cost.findMany({
      where: { date: dateFilter },
      orderBy: { date: "desc" },
    });

    res.json(costs.map(formatCost));
  }),
);

// Finance summary
router.get(
  "/finance/summary",
  handle(async (_req, res) => {
    const sales = await prisma.sale.findMany();
    const costs = await prisma.cost.findMany();

    const totalSales = sales.reduce(
      (sum, sale) => sum + toCurrency(sale.unitPrice) * sale.quantity,
      0,
    );
    const totalCost = costs.reduce(
      (sum, cost) => sum + toCurrency(cost.fixedCost) + toCurrency(cost.variableCost),
      0,
    );

    res.json({
      totalSales,
      totalCost,
      totalProfit: totalSales - totalCost,
    });
  }),
);

// Reports with filters, line (sales over time) and bar (profit by product)
router.get(
  "/reports",
  handle(async (req, res) => {
    const query = z
      .object({
        productId: z.coerce.number().int().positive().optional(),
        startDate: dateSchema.optional(),
        endDate: dateSchema.optional(),
      })
      .parse(req.query);

    const dateFilter =
      query.startDate || query.endDate
        ? {
            gte: query.startDate ? new Date(query.startDate) : undefined,
            lte: query.endDate ? new Date(query.endDate) : undefined,
          }
        : undefined;

    const saleWhere = {
      productId: query.productId,
      date: dateFilter,
    };

    const [sales, costs] = await Promise.all([
      prisma.sale.findMany({ where: saleWhere, include: { product: true } }),
      prisma.cost.findMany({ where: { date: dateFilter } }),
    ]);

    const totalSales = sales.reduce(
      (sum, sale) => sum + toCurrency(sale.unitPrice) * sale.quantity,
      0,
    );
    const totalCost = costs.reduce(
      (sum, cost) => sum + toCurrency(cost.fixedCost) + toCurrency(cost.variableCost),
      0,
    );
    const totalProfit = totalSales - totalCost;

    // Sales over time (line chart)
    const salesByDate = {};
    for (const sale of sales) {
      const key = sale.date.toISOString().slice(0, 10);
      salesByDate[key] = (salesByDate[key] || 0) + toCurrency(sale.unitPrice) * sale.quantity;
    }
    const lineSeries = Object.entries(salesByDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({ date, sales: value }));

    // Profit by product (allocate costs proportionally to revenue share)
    const revenueByProduct = {};
    for (const sale of sales) {
      const value = toCurrency(sale.unitPrice) * sale.quantity;
      revenueByProduct[sale.productId] = (revenueByProduct[sale.productId] || 0) + value;
    }

    const profitBars = Object.entries(revenueByProduct).map(([productId, revenue]) => {
      const share = totalSales > 0 ? revenue / totalSales : 0;
      const allocatedCost = totalCost * share;
      const profit = revenue - allocatedCost;
      const product = sales.find((s) => s.productId === Number(productId))?.product;
      return {
        productId: Number(productId),
        productName: product?.name ?? `Product ${productId}`,
        profit,
      };
    });

    res.json({
      totals: { totalSales, totalCost, totalProfit },
      lineSeries,
      profitBars,
    });
  }),
);

// Zod error handler
router.use((err, _req, res, next) => {
  if (err instanceof z.ZodError) {
    return res.status(400).json({ error: "Validation failed", details: err.errors });
  }
  return next(err);
});

export default router;

