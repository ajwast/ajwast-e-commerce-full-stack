const { DataTypes } = require("sequelize");

function defineCartItem(sequelize) {
  const CartItem = sequelize.define(
    "cartItem",
    {
      cartId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
      productId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
      },
      quantity: { type: DataTypes.INTEGER },
    },
    { timestamps: false },
  );
  return CartItem;
}

module.exports = { defineCartItem };
