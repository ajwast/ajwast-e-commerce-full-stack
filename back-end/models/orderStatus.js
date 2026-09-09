const { DataTypes } = require("sequelize");

function defineOrderStatus(sequelize) {
  const OrderStatus = sequelize.define(
    "order_status",
    {
      name: { type: DataTypes.STRING, unique: true, allowNull: false },
    },
    { timestamps: false },
  );
  return OrderStatus;
}

module.exports = { defineOrderStatus };
