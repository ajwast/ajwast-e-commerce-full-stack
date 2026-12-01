const { McpServer } = require("@modelcontextprotocol/server");
const { z } = require("zod");
const ProductService = require("../services/ProductService");
const OrderService = require("../services/OrderService");
const db = require("../models/index.js");
const productService = new ProductService(db);
const orderService = new OrderService(db);

function createMcpServer() {
  const server = new McpServer({
    name: "ecommerce-admin-mcp",
    version: "1.0.0",
  });

  // 1. Read-only Product Search tool (using ProductService)
  server.registerTool(
    "search_products",
    {
      title: "Search Products",
      description:
        "Search the store catalog by keyword, category, price range, or seller/user ID. Returns matching products with stock and pricing.",
      inputSchema: z.object({
        query: z
          .string()
          .optional()
          .describe("Search term for product name or SKU"),
        brand: z.string().optional().describe("Filter by brand slug or name"),
        category: z
          .string()
          .optional()
          .describe("Filter by category slug or name"),
        minPrice: z.number().nonnegative().optional(),
        maxPrice: z.number().nonnegative().optional(),
        limit: z.number().int().min(1).max(50).default(10),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ query, brand, category, minPrice, maxPrice, limit }) => {
      try {
        const products = await productService.searchProducts({
          query,
          brand,
          category,
          minPrice,
          maxPrice,
          limit,
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(products, null, 2),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            { type: "text", text: `Product search failed: ${err.message}` },
          ],
        };
      }
    },
  );

  // 2. Read-only Sales Analytics tool (using OrderService)
  server.registerTool(
    "get_sales_analytics",
    {
      title: "Get Sales Analytics",
      description:
        "Retrieve aggregated order and sales metrics (revenue, order count, average order value) for a given date range.",
      inputSchema: z.object({
        startDate: z.string().describe("ISO start date, e.g. 2026-01-01"),
        endDate: z.string().describe("ISO end date, e.g. 2026-01-31"),
        groupBy: z.enum(["day", "week", "month"]).default("day"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ startDate, endDate, groupBy }) => {
      try {
        const summary = await orderService.getSalesAnalytics({
          startDate,
          endDate,
          groupBy,
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            { type: "text", text: `Sales analytics failed: ${err.message}` },
          ],
        };
      }
    },
  );

  server.registerResource(
    "product-record",
    "product://{productId}",
    {
      title: "Product Record by ID",
      description: "Dynamic read-only resource for a product by its ID.",
      mimeType: "application/json",
    },
    async (uri) => {
      const productId = uri.path.split("/").pop();
      try {
        const product = await productService.getOne(productId);
        if (!product) {
          throw new Error(`Product with ID ${productId} not found`);
        }
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(product, null, 2),
            },
          ],
        };
      } catch (err) {
        throw new Error(`Failed to load product resource: ${err.message}`);
      }
    },
  );

  server.registerResource(
    "product-brands",
    "catalog://brands",
    {
      title: "Product Brands",
      description: "Live list of all product brands in the store catalog.",
      mimeType: "application/json",
    },
    async (uri) => {
      try {
        const brands = await db.Brand.findAll({
          attributes: ["id", "name"],
          order: [["name", "ASC"]],
          raw: true,
        });

        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(
                {
                  count: brands.length,
                  brands,
                },
                null,
                2,
              ),
            },
          ],
        };
      } catch (err) {
        throw new Error(`Failed to load brands resource: ${err.message}`);
      }
    },
  );

  // Dynamic read-only resource for all product categories
  server.registerResource(
    "product-categories",
    "catalog://categories",
    {
      title: "Product Categories",
      description: "Live list of all product categories in the store catalog.",
      mimeType: "application/json",
    },
    async (uri) => {
      try {
        const categories = await db.Category.findAll({
          attributes: ["id", "name"],
          order: [["name", "ASC"]],
          raw: true,
        });

        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(
                {
                  count: categories.length,
                  categories,
                },
                null,
                2,
              ),
            },
          ],
        };
      } catch (err) {
        throw new Error(`Failed to load categories resource: ${err.message}`);
      }
    },
  );

  return server;
}

module.exports = { createMcpServer };
