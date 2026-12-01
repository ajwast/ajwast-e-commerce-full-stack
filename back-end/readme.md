# Back End

The back end uses a dev script to run

```node
cd back-end
npm install
npm run dev
```

To run tests, use the test script from the back-end directory

```node
cd back-end
npm run test
```

The back end will run on address: "http://localhost:3000"

Send a GET request to the "/init" endpoint via Postman to populate the database.

## MCP Server

The MCP server uses the stdio transport and runs independently from the Express API. Start it from the `back-end` directory with:

```sh
npm run mcp
```

The server currently exposes a `ping` tool as a starting point for adding e-commerce tools in `mcp/mcp-server.js`.

## Example ENV

```
DB_HOST = localhost
DB_USER = username
DB_PASSWORD = password
DB_NAME = database

TOKEN_SECRET = generate from /utils/crypto.js
```

## Node and Package Versions

- Node v25.7.0
- npm v11.10.1

### Back End

    "cors": "^2.8.6",
    "debug": "~2.6.9",
    "ejs": "~2.6.1",
    "express": "~4.16.1",
    "http-errors": "~1.6.3",
    "jest": "^30.4.2",
    "jsonwebtoken": "^9.0.3",
    "morgan": "~1.9.1",
    "mysql2": "^3.22.3",
    "sequelize": "^6.37.8",
    "supertest": "^7.2.2",
    "swagger-autogen": "^2.23.7",
    "swagger-ui-express": "^5.0.1"
