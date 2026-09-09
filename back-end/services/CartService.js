const CRUDService = require("./CRUDService.js");

class CartService extends CRUDService {
  constructor(db) {
    super(db, "Cart");
  }

  async getCart(userId) {
    let cart = await this.model.findOne({
      attributes: ["id", "userId"],
      where: { userId },
      include: [
        {
          model: this.db.CartItem,
          attributes: ["productId", "quantity"],
          include: [
            {
              model: this.db.Product,
              attributes: ["name", "price"],
            },
          ],
        },
      ],
    });

    if (!cart) {
      cart = await this.model.create({ userId });
      cart.cartItems = [];
    }

    // Calculate "live" Membership
    const purchasedItems =
      (await this.db.OrderItem.sum("quantity", {
        include: [
          {
            model: this.db.Order,
            where: { userId },
            attributes: [],
          },
        ],
      })) || 0;

    let cartItemsCount = 0;
    cart.cartItems.forEach((item) => {
      cartItemsCount += item.quantity;
    });

    const totalItems = purchasedItems + cartItemsCount;

    const statuses = await this.db.Membership.findAll({
      order: [["threshold", "DESC"]],
    });

    let liveMembershipStatus = statuses[statuses.length - 1];
    for (const status of statuses) {
      if (totalItems >= status.threshold) {
        liveMembershipStatus = status;
        break;
      }
    }
    // Make the cart a plain text object and add the calculated membership status
    const plainCart = cart.get({ plain: true });
    plainCart.liveMembershipStatus = liveMembershipStatus;

    return plainCart;
  }

  async getTotalItems(userId) {
    const cart = await this.getCart(userId);

    let numItems = 0;

    cart.cartItems.forEach((item) => {
      numItems = numItems + item.quantity;
    });

    return numItems;
  }

  async addItem(item, userId) {
    const { productId, quantity } = item;
    const product = await this.db.Product.findOne({ where: { id: productId } });
    if (!product || product.quantity < quantity) {
      return false;
    }

    const cart = await this.model.findOne({ where: { userId } });
    if (!cart) {
      return false;
    }

    // Either add a new item to the cart or increment to an existing quantity
    const [cartItem, created] = await this.db.CartItem.findOrCreate({
      where: {
        cartId: cart.id,
        productId: productId,
      },
      defaults: {
        quantity: quantity,
      },
    });
    if (!created) {
      await cartItem.increment("quantity", { by: quantity });
    }

    return true;
  }

  async removeItem(productId, userId, quantityToRemove = 1) {
    const cart = await this.model.findOne({ where: { userId } });
    if (!cart) return false;

    const cartItem = await this.db.CartItem.findOne({
      where: { productId, cartId: cart.id },
    });

    if (!cartItem) {
      return false;
    }

    if (cartItem.quantity > quantityToRemove) {
      await cartItem.decrement("quantity", { by: quantityToRemove });
    } else {
      await cartItem.destroy();
    }

    return true;
  }

  async clearCart(cartId) {
    await this.db.CartItem.destroy({
      where: { cartId },
    });

    return true;
  }
}

module.exports = CartService;
