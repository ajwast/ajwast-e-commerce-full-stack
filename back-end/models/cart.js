const { DataTypes } = require("sequelize");

function defineCart(sequelize) {
  const Cart = sequelize.define("cart", {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
  });
  return Cart;
}

module.exports = { defineCart };
