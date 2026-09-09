const { DataTypes } = require("sequelize");

function defineOrders(sequelize) {
  const Order = sequelize.define("order", {
    orderNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    statusId: {
      type: DataTypes.INTEGER,
    },
    membershipId: {
      type: DataTypes.INTEGER,
    },
  });
  return Order;
}

module.exports = { defineOrders };
