const { DataTypes } = require("sequelize");

function defineMembership(sequelize) {
  const Membership = sequelize.define(
    "membership",
    {
      name: { type: DataTypes.STRING, unique: true, allowNull: false },
      discount: { type: DataTypes.INTEGER },
      threshold: { type: DataTypes.INTEGER },
    },
    { timestamps: false },
  );

  return Membership;
}

module.exports = { defineMembership };
