const { DataTypes } = require("sequelize");

function defineBrands(sequelize) {
  const Brand = sequelize.define(
    "brand",
    {
      name: { type: DataTypes.STRING, unique: true, allowNull: false },
    },
    { timestamps: false },
  );

  return Brand;
}

module.exports = { defineBrands };
