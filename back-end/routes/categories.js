const express = require("express");
const router = express.Router();
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const { checkIDParam, checkNameInput } = require("../middleware/userInput.js");
const msg = require("../utils/resMaker.js");

const db = require("../models/index.js");
const CRUDService = require("../services/CRUDService.js");
const categoryServ = new CRUDService(db, "Category");

router.get("/", validateAuth, async (req, res) => {
  // #swagger.tags = ['Category']
  // #swagger.description = "Returns all categories"
  try {
    const allCats = await categoryServ.getAll();
    const data = { result: "Retrieved all categories", categories: allCats };
    res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/:id", validateAuth, checkIDParam, async (req, res) => {
  // #swagger.tags = ['Category']
  // #swagger.description = "Returns a single category based on ID."
  try {
    const { id } = req.params;
    const category = await categoryServ.getOne(id);
    if (category) {
      const data = { result: "Retrieved category", category };
      return res.json(msg.success(data));
    }
    res.status(404).json(msg.error(404, "Category not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /*
  #swagger.tags = ['Category']
  #swagger.description = "Post request to create a new category. Admin protected"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $name: "Phones",
      }
    }
  }
   */
  try {
    const catInfo = req.body;
    const category = await categoryServ.create(catInfo);
    if (category) {
      const data = { result: "Successfully created new category", category };
      return res.json(msg.success(data));
    }
    return res.status(400).json(msg.error(400, "Unable to create category"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.put("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /*
  #swagger.tags = ['Category']
  #swagger.description = "Put request to edit a category. Admin protected"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $id: 1,
      $name: "Phones",
      }
    }
  }
   */
  try {
    const catInfo = req.body;
    if ("id" in catInfo && !isNaN(parseInt(catInfo.id))) {
      const category = await categoryServ.update(req.body);
      if (category) {
        const data = { result: "Retrieved category", category };
        return res.json(msg.success(data));
      }
      return res.status(404).json(msg.error(404, "Category not found"));
    }
    return res.status(400).json(msg.error(400, "Valid Category ID missing"));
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
    /*
  #swagger.tags = ['Category']
  #swagger.description = "Deletes a category by ID. Admin protected"

   */
    try {
      const { id } = req.params;
      const category = await categoryServ.delete(id);
      if (category) {
        const data = { result: "Successfully deleted category", category };
        return res.json(msg.success(data));
      }
      res.status(404).json(msg.error(404, "Category not found"));
    } catch (e) {
      if (e.name === "SequelizeForeignKeyConstraintError") {
        return res
          .status(400)
          .json(
            msg.error(
              400,
              "Cannot delete category. It is currently associated with one or more products.",
            ),
          );
      }
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
