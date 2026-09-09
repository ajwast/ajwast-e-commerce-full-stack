const { DataTypes } = require("sequelize");

function defineProduct(sequelize) {
  const Product = sequelize.define("product", {
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.STRING },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    imgurl: { type: DataTypes.STRING },
    isDeleted: { type: DataTypes.BOOLEAN, allowNull: false },
    brandId: {
      type: DataTypes.INTEGER,
    },
    categoryId: {
      type: DataTypes.INTEGER,
    },
  });

  return Product;
}

module.exports = { defineProduct };
