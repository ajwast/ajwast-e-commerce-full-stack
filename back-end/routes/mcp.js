const express = require("express");
const router = express.Router();
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const {
  NodeStreamableHTTPServerTransport,
} = require("@modelcontextprotocol/node");
const { createMcpServer } = require("../mcp/server");

router.post("/", validateAuth, checkAdmin, async (req, res) => {
  const server = createMcpServer();
  const transport = new NodeStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // Stateless mode
  });

  res.on("close", () => {
    transport.close();
    server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error("MCP request error:", err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Internal server error" },
        id: null,
      });
    }
  }
});

router.get("/", (_req, res) => {
  res.status(405).set("Allow", "POST").send("Method Not Allowed");
});

router.delete("/", (_req, res) => {
  res.status(405).set("Allow", "POST").send("Method Not Allowed");
});

module.exports = router;
