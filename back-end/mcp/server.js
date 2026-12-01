const { McpServer } = require("@modelcontextprotocol/server");
const { z } = require("zod");
const ProductService = require("../services/ProductService");
const UserService = require("../services/UserService");
const OrderService = require("../services/OrderService");
const db = require("../models/index.js");
const productService = new ProductService(db);
const userService = new UserService(db);
const orderService = new OrderService(db);

function createMcpServer() {
  const server = new McpServer({
    name: "ecommerce-admin-mcp",
    version: "1.0.0",
  });

  // 1. Read-only Product Search tool (using ProductService, with optional user lookup via UserService)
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
        category: z
          .string()
          .optional()
          .describe("Filter by category slug or name"),
        userId: z
          .string()
          .optional()
          .describe("Optional user/seller ID to filter products by"),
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
    async ({ query, category, minPrice, maxPrice, limit }) => {
      try {
        const products = await ProductService.searchProducts({
          query,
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
        const summary = await OrderService.getSalesAnalytics({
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

  return server;
}

module.exports = { createMcpServer };
