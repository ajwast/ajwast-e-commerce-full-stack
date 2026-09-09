const express = require("express");
const router = express.Router();
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const { checkIDParam, checkNameInput } = require("../middleware/userInput.js");
const msg = require("../utils/resMaker.js");

const db = require("../models/index.js");
const CRUDService = require("../services/CRUDService.js");
const roleService = new CRUDService(db, "Role");

router.get("/", validateAuth, async (req, res) => {
  /**
  #swagger.tags = ['Roles']
  #swagger.description = "Returns all Roles"
  */
  try {
    const allRoles = await roleService.getAll();
    const data = { result: "Retrieved all roles", roles: allRoles };
    res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/:id", validateAuth, checkIDParam, async (req, res) => {
  /**
  #swagger.tags = ['Roles']
  #swagger.description = "Return one role by ID."
  */
  try {
    const { id } = req.params;
    const role = await roleService.getOne(id);
    if (role) {
      const data = { result: "Role found", role };
      return res.json(msg.success(data));
    }
    res.status(404).json(msg.error(404, "Role not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /**
  #swagger.tags = ['Roles']
  #swagger.description = "Create a new Role. Admin protected"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $name: "Guest",
      }
    }
  }
  */
  try {
    const newRole = await roleService.create(req.body);
    if (newRole) {
      const data = {
        result: "Successfully created new role",
        role: newRole,
      };
      return res.json(msg.success(data));
    }
    return res.status(400).json(msg.error(400, "Unable to create role"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.put("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /**
  #swagger.tags = ['Roles']
  #swagger.description = "Update/change the details of a role. Name only. Admin protected"
    #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $id: 1,
      $name: "Guest",
      }
    }
  }
  */
  try {
    const info = req.body;
    if ("id" in info && !isNaN(parseInt(info.id))) {
      const updatedRole = await roleService.update(info);
      if (updatedRole) {
        const data = {
          result: "Successfully updated role",
          role: updatedRole,
        };
        return res.json(msg.success(data));
      }
      return res
        .status(404)
        .json(msg.error(404, "Could not update Role. Role not found"));
    }
    return res
      .status(400)
      .json(msg.error(400, "Could not update Role. Valid ID missing"));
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
  #swagger.tags = ['Roles']
  #swagger.description = "Delete a role from database by ID. Admin protected"
  */
    try {
      const { id } = req.params;
      const role = await roleService.delete(id);
      if (role) {
        const data = { result: "Role deleted", role };
        return res.json(msg.success(data));
      }
      res.status(404).json(msg.error(404, "Role not found"));
    } catch (e) {
      if (e.name === "SequelizeForeignKeyConstraintError") {
        return res
          .status(400)
          .json(
            msg.error(
              400,
              "Cannot delete role while it is associated with one or more users.",
            ),
          );
      }
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
