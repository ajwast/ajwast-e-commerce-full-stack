const express = require("express");
const router = express.Router();
const {
  validateAuth,
  checkUser,
  checkAdmin,
} = require("../middleware/auth.js");
const { checkCartInput, checkIDParam } = require("../middleware/userInput.js");
const msg = require("../utils/resMaker.js");

const db = require("../models/index.js");
const CartService = require("../services/CartService.js");
const OrderService = require("../services/OrderService.js");
const UserService = require("../services/UserService.js");
const CRUDService = require("../services/CRUDService.js");

const membershipServ = new CRUDService(db, "Membership");
const cartService = new CartService(db);
const orderService = new OrderService(db);
const userService = new UserService(db);

router.get("/", validateAuth, checkUser, async (req, res) => {
  /**
  #swagger.tags = ['Cart']
  #swagger.description = "Retrieve the user's cart. Returns both the cart itself and any items 'in' the cart. Logged in users only"
  */
  try {
    const { id } = req.user;
    const cart = await cartService.getCart(id);
    const data = { result: "Cart retrieved", cart };
    res.json(msg.success(data));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get("/checkout/now", validateAuth, checkUser, async (req, res) => {
  /**
  #swagger.tags = ['Cart']
  #swagger.description = "Checkout cart. Creates an Order from the current contents of the cart. Updates user membership status based on previous items plus cart items and applies to order. Cart is cleared afterwards. Logged in users only"
  */
  try {
    const { id } = req.user;
    const cart = await cartService.getCart(id);

    if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
      return res.status(400).json(msg.error(400, "Cart is empty"));
    }

    // Verify stock availability for all cart items before creating order
    for (const item of cart.cartItems) {
      const product = await db.Product.findOne({
        where: { id: item.productId },
      });
      if (!product || product.isDeleted || product.quantity < item.quantity) {
        return res
          .status(400)
          .json(
            msg.error(
              400,
              `Insufficient stock or unavailable product: ${product ? product.name : "ID " + item.productId}`,
            ),
          );
      }
    }

    const { liveMembershipStatus } = cart;

    // Snapshot the membership for the current order
    const order = await orderService.create(id, liveMembershipStatus.id);

    try {
      // Add items to order with the discount applied
      for (const item of cart.cartItems) {
        await orderService.addItem(
          item,
          order.id,
          liveMembershipStatus.discount,
        );
      }
    } catch (err) {
      // Rollback created order if item addition fails
      await orderService.delete(order.id);
      throw err;
    }

    // Update user profile membership for NEXT purchase
    const numCurrentItems = await orderService.getTotalPurchasedItems(id);
    let numCartItems = 0;
    cart.cartItems.forEach((item) => {
      numCartItems += item.quantity;
    });
    await userService.updateMembership(id, numCurrentItems + numCartItems);

    await cartService.clearCart(cart.id);

    const viewOrder = await orderService.viewOrder(order.id);
    if (viewOrder) {
      const data = {
        result: "Cart successfully checked out. New order created",
        order: viewOrder,
      };
      res.json(msg.success(data));
    } else {
      res
        .status(500)
        .json(msg.error(500, "Order created but could not be retrieved"));
    }
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/", validateAuth, checkUser, checkCartInput, async (req, res) => {
  /**
  #swagger.tags = ['Cart']
  #swagger.description = "Post request. Add an item/quantity of a specific item to the user's cart. Returns cart and items. Logged in users only"
    #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $productId: 10,
      $quantity: 5,
      }
    }
  }
  */
  try {
    const addItem = await cartService.addItem(req.body, req.user.id);
    if (addItem) {
      const cart = await cartService.getCart(req.user.id);
      const data = { result: "Items added to cart successfully", cart };
      return res.json(msg.success(data));
    }
    res
      .status(400)
      .json(
        msg.error(
          400,
          "Could not add items to cart. Either insufficient items in stock or item does not exist",
        ),
      );
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.delete(
  "/",
  validateAuth,
  checkUser,
  checkCartInput,
  async (req, res) => {
    /**
  #swagger.tags = ['Cart']
  #swagger.description = "Removes/reduces quantity of a specified item from the user's cart. Logged in users only"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $productId: 10,
      $quantity: 4,
      }
    }
  }
  */
    try {
      const { productId, quantity } = req.body;
      const removeItem = await cartService.removeItem(
        productId,
        req.user.id,
        quantity,
      );
      if (removeItem) {
        const cart = await cartService.getCart(req.user.id);
        const data = { result: "Item removed from cart", cart };
        return res.json(msg.success(data));
      }
      res
        .status(400)
        .json(
          msg.error(
            400,
            "Could not remove item from cart. Item not found in cart",
          ),
        );
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
