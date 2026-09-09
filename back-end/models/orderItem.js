const { DataTypes } = require("sequelize");

function defineOrderItem(sequelize) {
  const OrderItem = sequelize.define(
    "orderItem",
    {
      orderId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
      productId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
      quantity: { type: DataTypes.INTEGER },
      priceAtPurchase: { type: DataTypes.DECIMAL(10, 2) },
    },
    { timestamps: false },
  );
  return OrderItem;
}

module.exports = { defineOrderItem };
