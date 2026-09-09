const express = require("express");
const router = express.Router();
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const {
  checkIDParam,
  checkProductInput,
} = require("../middleware/userInput.js");
const msg = require("../utils/resMaker.js");
const db = require("../models/index.js");
const ProductService = require("../services/ProductService.js");

const productService = new ProductService(db);

router.get("/", validateAuth, async (req, res) => {
  // #swagger.tags = ['Products']
  // #swagger.description = "Returns all active products to logged in users. Also returns inactive products to admin users"
  try {
    const user = req.user;
    const allProducts = await productService.getAll();
    if (allProducts.length === 0) {
      return res.status(404).json(msg.error(404, "No products found"));
    }
    if (user.role === 1) {
      const data = { result: "Retrieved all products", data: allProducts };
      return res.json(msg.success(data));
    }

    const activeProducts = allProducts.filter((product) => {
      return product.isDeleted === 0;
    });
    const data = {
      result: "Retrieved all active products",
      data: activeProducts,
    };
    return res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/:id", validateAuth, checkIDParam, async (req, res) => {
  // #swagger.tags = ['Products']
  // #swagger.description = "Returns a single product to a logged in user using ID"
  try {
    const { id } = req.params;
    const product = await productService.getOne(id);
    if (product) {
      const data = { result: "Retrieved product successfully", data: product };
      return res.json(msg.success(data));
    }

    res.status(404).json(msg.error(404, "Product not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post(
  "/",
  validateAuth,
  checkAdmin,
  checkProductInput,
  async (req, res) => {
    /*
  #swagger.tags = ['Products']
  #swagger.description = "Create a new product"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $name: "iPhone Pro",
      $description: "A Professional iPhone",
      $price: 599,
      $quantity: 10,
      $imgurl: "http://here/is/an/image.png",
      $brandId: 1,
      $categoryId: 2
      }
    }
   */
    try {
      const newProduct = await productService.create(req.body);
      if (newProduct) {
        const data = {
          result: "Successfully created a new product",
          product: newProduct,
        };
        return res.json(msg.success(data));
      } else {
        return res
          .status(400)
          .json(
            msg.error(
              400,
              "Unable to create. Information may be missing or duplicated",
            ),
          );
      }
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

router.put(
  "/",
  validateAuth,
  checkAdmin,
  checkProductInput,
  async (req, res) => {
    /*
  #swagger.tags = ['Products']
  #swagger.description = "Edit/update the details of a product"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $id: 1,
      $name: "iPhone 7",
      $description: "An Unprofessional iPhone",
      $price: 599,
      $quantity: 10,
      $imgurl: "http://here/is/an/image.png",
      $brandId: 1,
      $categoryId: 2
      }
    }
  }
   */
    try {
      if (req.body && req.body.id && !isNaN(parseInt(req.body.id))) {
        const updateProduct = await productService.update(req.body);
        if (updateProduct) {
          const data = {
            result: "Product updated successfully",
            product: updateProduct,
          };
          return res.json(msg.success(data));
        }
        return res.status(404).json(msg.error(404, "Product not found"));
      }
      return res
        .status(400)
        .json(msg.error(400, "Valid Product ID must be provided"));
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);
router.delete(
  "/:id",
  validateAuth,
  checkAdmin,
  checkIDParam,
  async (req, res) => {
    // #swagger.tags = ['Products']
    // #swagger.description = "Soft delete product using ID. Product is made inactive and will no longer show to users"
    try {
      const { id } = req.params;
      const deleted = await productService.delete(id);
      if (deleted) {
        const data = { result: "Product deleted", deleted };
        return res.json(msg.success(data));
      }
      res.status(404).json(msg.error(404, "Product not found"));
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
