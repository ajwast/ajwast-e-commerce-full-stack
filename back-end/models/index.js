const { Sequelize } = require("sequelize");

const { defineUser } = require("./users.js");
const { defineRoles } = require("./roles.js");
const { defineBrands } = require("./brands.js");
const { defineCategory } = require("./categories.js");
const { defineProduct } = require("./products.js");
const { defineMembership } = require("./membership.js");
const { defineOrders } = require("./orders.js");
const { defineOrderStatus } = require("./orderStatus.js");
const { defineOrderItem } = require("./orderItem.js");
const { defineCart } = require("./cart.js");
const { defineCartItem } = require("./cartItems.js");

const { execSync } = require("child_process");

function initDB() {
  let sequelize;
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

  if (DB_HOST && DB_NAME) {
    try {
      sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
        host: DB_HOST,
        dialect: "mysql",
        logging: false,
      });
    } catch {
      console.log("Falling back to SQLite...");
      sequelize = new Sequelize({
        dialect: "sqlite",
        storage: "./db.db",
        logging: false,
      });
    }
  } else {
    console.log("Falling back to SQLite...");
    sequelize = new Sequelize({
      dialect: "sqlite",
      storage: "./db.db",
      logging: false,
    });
  }
  return sequelize;
}

const sequelize = initDB();

//Define a single db container
const db = {
  sequelize,
  Sequelize,
};

// Define all models

db.User = defineUser(sequelize);
db.Role = defineRoles(sequelize);
db.Brand = defineBrands(sequelize);
db.Category = defineCategory(sequelize);
db.Membership = defineMembership(sequelize);
db.Product = defineProduct(sequelize);
db.Order = defineOrders(sequelize);
db.OrderStatus = defineOrderStatus(sequelize);
db.OrderItem = defineOrderItem(sequelize);
db.Cart = defineCart(sequelize);
db.CartItem = defineCartItem(sequelize);

//Define associations

db.Role.hasMany(db.User, { foreignKey: "roleId" });
db.User.belongsTo(db.Role, { foreignKey: "roleId" });

db.Brand.hasMany(db.Product, { foreignKey: "brandId", onDelete: "RESTRICT" });
db.Product.belongsTo(db.Brand, { foreignKey: "brandId", onDelete: "RESTRICT" });

db.Category.hasMany(db.Product, {
  foreignKey: "categoryId",
  onDelete: "RESTRICT",
});
db.Product.belongsTo(db.Category, {
  foreignKey: "categoryId",
  onDelete: "RESTRICT",
});

db.Cart.hasMany(db.CartItem, { foreignKey: "cartId" });
db.CartItem.belongsTo(db.Cart, { foreignKey: "cartId" });

db.Product.hasMany(db.CartItem, { foreignKey: "productId" });
db.CartItem.belongsTo(db.Product, { foreignKey: "productId" });

db.User.hasOne(db.Cart, { foreignKey: "userId" });
db.Cart.belongsTo(db.User, { foreignKey: "userId" });

db.OrderStatus.hasMany(db.Order, { foreignKey: "statusId" });
db.Order.belongsTo(db.OrderStatus, { foreignKey: "statusId" });

db.Order.belongsToMany(db.Product, {
  through: db.OrderItem,
  foreignKey: "orderId",
  otherKey: "productId",
});
db.Product.belongsToMany(db.Order, {
  through: db.OrderItem,
  foreignKey: "productId",
  otherKey: "orderId",
});

db.Membership.hasMany(db.User, {
  foreignKey: "membershipId",
  onDelete: "RESTRICT",
});
db.User.belongsTo(db.Membership, {
  foreignKey: "membershipId",
  onDelete: "RESTRICT",
});

db.Order.belongsTo(db.Membership, {
  foreignKey: "membershipId",
  onDelete: "RESTRICT",
});
db.Membership.hasMany(db.Order, {
  foreignKey: "membershipId",
  onDelete: "RESTRICT",
});

db.User.hasMany(db.Order, { foreignKey: "userId" });
db.Order.belongsTo(db.User, { foreignKey: "userId" });

db.Order.hasMany(db.OrderItem, { foreignKey: "orderId" });
db.OrderItem.belongsTo(db.Order, { foreignKey: "orderId" });

db.Product.hasMany(db.OrderItem, { foreignKey: "productId" });
db.OrderItem.belongsTo(db.Product, { foreignKey: "productId" });

// sequelize.sync({ force: true });

sequelize.sync();

module.exports = db;
