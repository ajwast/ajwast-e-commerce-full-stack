const express = require("express");
const router = express.Router();
const {
  validateAuth,
  checkAdmin,
  checkUser,
} = require("../middleware/auth.js");
const msg = require("../utils/resMaker.js");
const db = require("../models/index.js");
const OrderService = require("../services/OrderService.js");
const UserService = require("../services/UserService.js");
const userService = new UserService(db);

const { checkIDParam } = require("../middleware/userInput.js");

const orderService = new OrderService(db);

router.get("/", validateAuth, checkAdmin, async (req, res) => {
  /**
  #swagger.tags = ['Orders']
  #swagger.description = "Retreives all orders regardless of status or user.  Admin protected"
  */
  try {
    const allOrders = await orderService.getAll();
    if (allOrders.length === 0) {
      return res.status(404).json(msg.error(404, "No orders found"));
    }
    const data = { result: "Retrieved all orders", allOrders };
    return res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/user/", validateAuth, checkUser, async (req, res) => {
  /**
  #swagger.tags = ['Orders']
  #swagger.description = "Retreives all orders associated with the logged in user"
  */
  try {
    const user = req.user;
    const userOrders = await orderService.getUserOrders(user.id);
    const data = {
      result: `Retrieved all orders belonging to user: ${user.username}`,
      orders: userOrders,
    };
    res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/:id", validateAuth, checkAdmin, checkIDParam, async (req, res) => {
  /**
  #swagger.tags = ['Orders']
  #swagger.description = "Retreives a single order and all the items in the order.  Admin protected"
  */
  try {
    const { id } = req.params;
    const order = await orderService.viewOrder(id);
    if (order) {
      const data = { result: "Retrieved Order and Items", order };
      return res.json(msg.success(data));
    }
    res.status(404).json(msg.error(404, "Order not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.put(
  "/status/:id",
  validateAuth,
  checkAdmin,
  checkIDParam,
  async (req, res) => {
    /**
  #swagger.tags = ['Orders']
  #swagger.description = "Change the status of an order.  Admin protected"
    #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $statusId: "2",
      }
    }
  }
  */
    try {
      const { id } = req.params;
      const { statusId } = req.body;

      if (!statusId || isNaN(parseInt(statusId))) {
        return res.status(400).json(msg.error(400, "Valid statusId is required"));
      }

      const updated = await orderService.changeStatus(id, statusId);
      if (updated) {
        return res.json(
          msg.success({ result: "Order status updated", order: updated }),
        );
      }
      return res.status(404).json(msg.error(404, "Order not found"));
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

router.delete("/:id", validateAuth, checkAdmin, checkIDParam, async (req, res) => {
  /**
  #swagger.tags = ['Orders']
  #swagger.description = "Deleted a specific oder by ID. Admin protected"
  */
  try {
    const { id } = req.params;
    const toDelete = await orderService.delete(id);
    if (toDelete) {
      const data = { result: "Order successfully deleted", order: toDelete };
      return res.json(msg.success(data));
    }
    return res
      .status(404)
      .json(msg.error(404, "Order unsuccessful. Order not found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

module.exports = router;
