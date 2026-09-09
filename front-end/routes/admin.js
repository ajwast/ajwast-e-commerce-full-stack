var express = require("express");
var router = express.Router();

async function getData(type) {
  const res = await fetch("http://localhost:3000/" + type);
  const data = await res.json();
  return data.data;
}

/* GET home page. */
router.get("/", function (req, res, next) {
  const titles = [];
  res.render("dashboard", { titles });
});

router.get("/products", async (req, res) => {
  const titles = [
    "ID",
    "Name",
    "Description",
    "Quantity",
    "Price",
    "Brand",
    "Category",
    "Image",
    "Active",
    "Date Added",
  ];
  const brands = await getData("brands");
  brands.brands.unshift({ name: "None" });

  const categories = await getData("categories");
  categories.categories.unshift({ name: "None" });

  res.render("products", {
    titles: titles,
    heading: "Products",
    brands: brands.brands,
    categories: categories.categories,
  });
});

router.get("/brands", (req, res) => {
  const titles = ["ID", "Name"];
  res.render("brands", { titles: titles, heading: "Brands" });
});
router.get("/categories", (req, res) => {
  const titles = ["ID", "Name"];
  res.render("categories", { titles: titles, heading: "Categories" });
});
router.get("/memberships", (req, res) => {
  const titles = ["ID", "Name", "Discount", "Threshold"];
  res.render("memberships", { titles: titles, heading: "Memberships" });
});
router.get("/users", (req, res) => {
  const titles = [
    "ID",
    "Username",
    "Role",
    "First Name",
    "Surname",
    "Email",
    "Address",
    "City",
    "Phone",
  ];
  res.render("users", { titles: titles, heading: "Users" });
});
router.get("/orders", (req, res) => {
  const titles = [
    "ID",
    "Order Number",
    "User",
    "Membership",
    "Date Created",
    "Status",
  ];
  res.render("orders", { titles: titles, heading: "Orders" });
});

module.exports = router;
