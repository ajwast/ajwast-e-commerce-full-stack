const { DataTypes } = require("sequelize");

function defineCategory(sequelize) {
  const Category = sequelize.define(
    "category",
    {
      name: { type: DataTypes.STRING, unique: true, allowNull: false },
    },
    { timestamps: false },
  );

  return Category;
}

module.exports = { defineCategory };
