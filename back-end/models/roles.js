const { DataTypes } = require("sequelize");

function defineRoles(sequelize) {
  const Role = sequelize.define(
    "role",
    {
      name: { type: DataTypes.STRING, unique: true },
    },
    { timestamps: false },
  );

  return Role;
}

module.exports = { defineRoles };
