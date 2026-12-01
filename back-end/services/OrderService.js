const CRUDService = require("./CRUDService.js");
const crypto = require("crypto");

class OrderService extends CRUDService {
  constructor(db) {
    super(db, "Order");
  }

  async getAll() {
    const allOrders = await this.model.findAll({
      include: [{ model: this.db.Membership }, { model: this.db.OrderStatus }],
    });
    return allOrders;
  }

  async getUserOrders(userId) {
    const orders = await this.model.findAll({
      where: { userId },
      include: [
        {
          model: this.db.OrderItem,
          attributes: ["productId", "quantity", "priceAtPurchase"],
          include: [
            {
              model: this.db.Product,
              attributes: ["name"],
            },
          ],
        },
      ],
    });
    return orders;
  }

  async getTotalPurchasedItems(userId) {
    const total = await this.db.OrderItem.sum("quantity", {
      include: [
        {
          model: this.db.Order,
          where: { userId },
          attributes: [],
        },
      ],
    });
    return total;
  }

  async viewOrder(orderId) {
    const order = await this.model.findOne({
      attributes: ["userId", "statusId"],
      where: { id: orderId },
      include: [
        {
          model: this.db.OrderItem,
          attributes: ["productId", "quantity", "priceAtPurchase"],
          include: [
            {
              model: this.db.Product,
              attributes: ["name"],
            },
          ],
        },
      ],
    });

    return order;
  }

  async create(userId, membershipId) {
    const orderNumber = crypto.randomBytes(4).toString("hex");
    const newOrder = await this.model.create({
      orderNumber,
      userId,
      statusId: 1,
      membershipId: membershipId,
    });
    return newOrder;
  }

  async addItem(item, orderId, discount) {
    const { productId, quantity } = item;
    const findProduct = await this.db.Product.findOne({
      where: { id: productId },
    });

    if (!findProduct || findProduct.quantity < quantity) {
      throw new Error("Insufficient stock or product not found");
    }

    const originalPrice = findProduct.price;
    const discountedPrice = originalPrice * (1 - discount / 100);

    const orderItem = await this.db.OrderItem.create({
      orderId,
      productId,
      quantity,
      priceAtPurchase: discountedPrice.toFixed(2),
    });

    // Decrement stock
    await findProduct.decrement("quantity", { by: quantity });

    return orderItem;
  }

  async changeStatus(orderId, statusId) {
    const order = await this.model.findOne({ where: { id: orderId } });
    if (!order) {
      return false;
    }
    await order.update({ statusId });
    return order;
  }

  async getSalesAnalytics(startDate, endDate) {
    const analytics = await this.model.findAll({
      attributes: [
        [
          this.db.sequelize.fn("COUNT", this.db.sequelize.col("id")),
          "orderCount",
        ],
        [
          this.db.sequelize.fn("SUM", this.db.sequelize.col("totalAmount")),
          "totalRevenue",
        ],
        [
          this.db.sequelize.literal("SUM(totalAmount) / NULLIF(COUNT(id), 0)"),
          "averageOrderValue",
        ],
      ],
      where: {
        createdAt: {
          [this.db.Sequelize.Op.between]: [startDate, endDate],
        },
      },
    });

    return analytics[0];
  }
}

module.exports = OrderService;
