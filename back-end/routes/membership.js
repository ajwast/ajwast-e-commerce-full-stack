const express = require("express");
const router = express.Router();
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const { checkIDParam, checkNameInput } = require("../middleware/userInput.js");
const msg = require("../utils/resMaker.js");
const db = require("../models/index.js");
const CRUDService = require("../services/CRUDService.js");

const membershipServ = new CRUDService(db, "Membership");

router.get("/", validateAuth, async (req, res) => {
  /**
  #swagger.tags = ['Memberships']
  #swagger.description = "Retreives all Membership statuses."
  */
  try {
    const memberships = await membershipServ.getAll();

    const data = { result: "Retreived all memberships", memberships };
    res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/:id", validateAuth, checkIDParam, async (req, res) => {
  /**
  #swagger.tags = ['Memberships']
  #swagger.description = "Return one membership by ID."
  */
  try {
    const { id } = req.params;
    const membership = await membershipServ.getOne(id);
    if (membership) {
      const data = { result: "Membership found", membership };
      return res.json(msg.success(data));
    }
    res.status(404).json(msg.error(404, "Membership not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /**
  #swagger.tags = ['Memberships']
  #swagger.description = "Create a new Membership status. Admin protected"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $name: "Platinum",
      $discount: 50,
      $threshold: 50
      }
    }
  }
  */
  try {
    const newMembership = await membershipServ.create(req.body);
    if (newMembership) {
      const data = {
        result: "Successfully created new membership",
        membership: newMembership,
      };
      return res.json(msg.success(data));
    }
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.put("/", validateAuth, checkAdmin, checkNameInput, async (req, res) => {
  /**
  #swagger.tags = ['Memberships']
  #swagger.description = "Edit the details of a specific Membership status. Admin protected"
    #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $id: 1,
      $name: "Bronze",
      $discount: 5,
      $threshold: 5
      }
    }
  }
  */
  try {
    const info = req.body;
    if ("id" in info) {
      const updatedMembership = await membershipServ.update(info);
      if (updatedMembership) {
        const data = { result: "Successfully updated membership", membership: updatedMembership };
        return res.json(msg.success(data));
      }
      return res.status(404).json(msg.error(404, "Membership not found"));
    }
    return res.status(400).json(msg.error(400, "Membership ID missing"));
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
  #swagger.tags = ['Memberships']
  #swagger.description = "Delete a specific Membership status by ID. Admin protected"
  */
    try {
      const { id } = req.params;
      const membership = await membershipServ.delete(id);
      if (membership) {
        const data = { result: "Membership deleted", membership };
        return res.json(msg.success(data));
      }
      res.status(400).json(msg.error(400, "Membership not found"));
    } catch (e) {
      if (e.name === "SequelizeForeignKeyConstraintError") {
        return res
          .status(400)
          .json(
            msg.error(
              400,
              "Cannot delete membership status. It is currently assigned to one or more users.",
            ),
          );
      }
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
