const express = require("express");
const router = express.Router();
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const { checkIDParam, checkNameInput } = require("../middleware/userInput.js");
const msg = require("../utils/resMaker.js");

const db = require("../models/index.js");
const CRUDService = require("../services/CRUDService.js");
const brandService = new CRUDService(db, "Brand");

router.get("/", validateAuth, async (req, res) => {
  /**
  #swagger.tags = ['Brands']
  #swagger.description = "Return all brands."
  */
  try {
    const allBrands = await brandService.getAll();
    const data = { result: "Retrieved all brands", brands: allBrands };
    res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/:id", validateAuth, checkIDParam, async (req, res) => {
  /**
  #swagger.tags = ['Brands']
  #swagger.description = "Return one brand by ID."
  */
  try {
    const { id } = req.params;
    const brand = await brandService.getOne(id);
    if (brand) {
      const data = { result: "Brand found", brand };
      return res.json(msg.success(data));
    }
    res.status(404).json(msg.error(404, "Brand not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /**
  #swagger.tags = ['Brands']
  #swagger.description = "Create a new Brand. Admin protected"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $name: "Microsoft",
      }
    }
  }
  */
  try {
    const newBrand = await brandService.create(req.body);
    if (newBrand) {
      const data = {
        result: "Successfully created new brand",
        brand: newBrand,
      };
      return res.json(msg.success(data));
    }
    return res.status(400).json(msg.error(400, "Unable to create brand"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.put("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /**
  #swagger.tags = ['Brands']
  #swagger.description = "Update/change the details of a brand.  Name only. Admin protected"
    #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $id: 1,
      $name: "Microsoft",
      }
    }
  }
  */
  try {
    const info = req.body;
    if ("id" in info && !isNaN(parseInt(info.id))) {
      const updatedBrand = await brandService.update(info);
      if (updatedBrand) {
        const data = {
          result: "Successfully updated brand",
          brand: updatedBrand,
        };
        return res.json(msg.success(data));
      }
      return res
        .status(404)
        .json(msg.error(404, "Could not update Brand. Brand not found"));
    }
    return res
      .status(400)
      .json(msg.error(400, "Could not update Brand. Valid ID missing"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.delete(
  "/:id",
  validateAuth,
  checkAdmin,
  checkIDParam,
  async (req, res) => {
    /**
  #swagger.tags = ['Brands']
  #swagger.description = "Delete a brand from database by ID. Admin protected"
  */
    try {
      const { id } = req.params;
      const brand = await brandService.delete(id);
      if (brand) {
        const data = { result: "Brand deleted", brand };
        return res.json(msg.success(data));
      }
      res.status(404).json(msg.error(404, "Brand not found"));
    } catch (e) {
      if (e.name === "SequelizeForeignKeyConstraintError") {
        return res
          .status(400)
          .json(
            msg.error(
              400,
              "Cannot delete brand while it is associated with one or more products.",
            ),
          );
      }
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
