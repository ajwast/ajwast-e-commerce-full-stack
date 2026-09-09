const express = require("express");
const router = express.Router();
const db = require("../models/index.js");
const msg = require("../utils/resMaker.js");
const seed = require("../utils/seedData.js");

/* GET home page. */
router.get("/", function (req, res, next) {
  /**
  #swagger.tags = ['Home']
  #swagger.description = "Show status of API"
  */
  try {
    res.render("index", { title: "Express" });
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/init", async (req, res) => {
  /**
  #swagger.tags = ['Home']
  #swagger.description = "Initialise the database and seed data. Checks each table and populates if empty."
  */
  try {
    // Seed independant tables
    await seed.seedRoles();
    await seed.seedMemberships();
    await seed.seedOrderStatuses();
    await seed.seedAdminUser();

    // Check data for Brands, Categories, and Products
    const brandCount = await db.Brand.count();
    const categoryCount = await db.Category.count();
    const productCount = await db.Product.count();

    if (brandCount === 0 || categoryCount === 0 || productCount === 0) {
      console.log("Fetching product data from external API...");
      const response = await fetch(
        "http://backend.restapi.co.za/items/products",
      );
      const json = await response.json();
      const items = json.data;

      if (brandCount === 0) await seed.seedBrands(items);
      if (categoryCount === 0) await seed.seedCategories(items);
      if (productCount === 0) await seed.seedProducts(items);
    }

    res.json(msg.success({ result: "Database initialization check complete" }));
  } catch (e) {
    console.error(e);
    res.status(500).json(msg.serverErr());
  }
});

module.exports = router;
