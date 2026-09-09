const express = require("express");
const router = express.Router();
const { validateAuth } = require("../middleware/auth.js");
const msg = require("../utils/resMaker.js");

const ProductService = require("../services/ProductService.js");
const db = require("../models/index.js");

const productService = new ProductService(db, "Product");

router.post("/", validateAuth, async (req, res) => {
  /*
  #swagger.tags = ['Search']
  #swagger.description = "Returns results of the product search based on Name, Brand and Category."
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $name: "iPhone",
      $brandId: 1,
      $categoryId: 1
      }
    }
  }
  */
  try {
    const { name, brandId, categoryId } = req.body;
    
    // Check if at least one parameter is provided
    if (!name && !brandId && !categoryId) {
      return res
        .status(400)
        .json(msg.error(400, "Search must have at least one parameter: name, brandId, or categoryId"));
    }

    // Basic type validation
    if (name && typeof name !== "string") {
        return res.status(400).json(msg.error(400, "Search name must be a string"));
    }
    if (brandId && isNaN(parseInt(brandId))) {
        return res.status(400).json(msg.error(400, "brandId must be a valid number"));
    }
    if (categoryId && isNaN(parseInt(categoryId))) {
        return res.status(400).json(msg.error(400, "categoryId must be a valid number"));
    }

    const result = await productService.search(name, brandId, categoryId);
    const data = { result: "Search successful", products: result || [] };
    return res.json(msg.success(data));
    
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

module.exports = router;
