const db = require("../models/index.js");
const { hashPassword } = require("./crypto.js");
const crypto = require("crypto");

const CRUDService = require("../services/CRUDService.js");
const UserService = require("../services/UserService.js");
const ProductService = require("../services/ProductService.js");

const roleService = new CRUDService(db, "Role");
const membershipService = new CRUDService(db, "Membership");
const orderStatusService = new CRUDService(db, "OrderStatus");
const brandService = new CRUDService(db, "Brand");
const categoryService = new CRUDService(db, "Category");
const productService = new ProductService(db);
const userService = new UserService(db);

async function seedRoles() {
  const count = await roleService.count();
  if (count === 0) {
    const roles = ["Admin", "User"];
    for (const name of roles) {
      await roleService.create({ name });
    }
    console.log("Roles seeded.");
  }
}

async function seedMemberships() {
  const count = await membershipService.count();
  if (count === 0) {
    const memberships = [
      { name: "Bronze", discount: 0, threshold: 0 },
      { name: "Silver", discount: 15, threshold: 15 },
      { name: "Gold", discount: 30, threshold: 30 },
    ];
    for (const item of memberships) {
      await membershipService.create(item);
    }
    console.log("Memberships seeded.");
  }
}

async function seedOrderStatuses() {
  const count = await orderStatusService.count();
  if (count === 0) {
    const statuses = ["In Progress", "Ordered", "Completed"];
    for (const name of statuses) {
      await orderStatusService.create({ name });
    }
    console.log("Order statuses seeded.");
  }
}

async function seedAdminUser() {
  const admin = await db.User.findOne({ where: { username: "Admin" } });
  if (!admin) {
    const salt = crypto.randomBytes(16).toString("hex");
    await db.User.create({
      firstname: "Admin",
      surname: "Support",
      username: "Admin",
      email: "admin@noroff.no",
      password: hashPassword("P@ssword2023", salt),
      city: "Online",
      address: "Online",
      phone: "911",
      salt,
      roleId: 1,
      membershipId: 1,
    });
    console.log("Admin user seeded.");
  }
}

async function seedBrands(items) {
  const count = await brandService.count();
  if (count === 0) {
    const brands = [...new Set(items.map((item) => item.brand))];
    for (const name of brands) {
      await brandService.create({ name });
    }
    console.log("Brands seeded.");
  }
}

async function seedCategories(items) {
  const count = await categoryService.count();
  if (count === 0) {
    const categories = [...new Set(items.map((item) => item.category))];
    for (const name of categories) {
      await categoryService.create({ name });
    }
    console.log("Categories seeded.");
  }
}

async function seedProducts(items) {
  const count = await productService.count();
  if (count === 0) {
    for (const item of items) {
      const brand = await db.Brand.findOne({ where: { name: item.brand } });
      const category = await db.Category.findOne({
        where: { name: item.category },
      });
      await productService.create({
        name: item.name,
        description: item.description,
        price: item.price,
        quantity: item.quantity,
        imgurl: item.imgurl,
        brandId: brand ? brand.id : null,
        categoryId: category ? category.id : null,
      });
    }
    console.log("Products seeded.");
  }
}

module.exports = {
  seedRoles,
  seedMemberships,
  seedOrderStatuses,
  seedAdminUser,
  seedBrands,
  seedCategories,
  seedProducts,
};
