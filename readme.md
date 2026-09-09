# NodeJS + Sequelize/MySQL Backend E-Commerce Project

This is a backend development project originally for the Noroff Backend Development exam. It is presented as an e-commerce platform with:

### Backend

- ExpressJS REST API
- MySQL database
- Sequelize ORM and database schema
- DB-based Cart and Checkout functionality
- Jest and supertest unit tests
- JWT-based authentication and middleware
- Swagger API documentation

### Frontend

- HTML/CSS/JS client
- Admin dashboard to access CRUD functionality
- Search functionality
- Bootstrap CSS

### Database Schema

<img src="db-schema.png" height="500" />

## Example ENV

```
DB_HOST = localhost
DB_USER = username
DB_PASSWORD = password
DB_NAME = database

TOKEN_SECRET = generate from /utils/crypto.js
```

## Installation and Running

The back end and front end are run separately. Dependencies and startup must be done for each part.

### Back End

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

### Front End

The front end depends only on Bootstrap and runs from a standard start script

```node
cd front-end
npm install
npm start
```

The admin panel can then be accessed via "http://localhost:3001"

Ensure database is populated before attempting to login

## Node and Package Versions

- Node v25.7.0
- npm v11.10.1

### Front End

    "bootstrap": "^5.3.8",
    "cookie-parser": "~1.4.4",
    "debug": "~2.6.9",
    "ejs": "~2.6.1",
    "express": "~4.16.1",
    "http-errors": "~1.6.3",
    "morgan": "~1.9.1"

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
