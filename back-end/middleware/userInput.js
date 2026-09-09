const msg = require("../utils/resMaker.js");

// Valid input for User model
function checkUserInput(req, res, next) {
  if (!req.body) {
    return res
      .status(400)
      .json(msg.error(400, "Missing information in the request"));
  }

  const requiredFields = [
    "firstname",
    "surname",
    "username",
    "email",
    "password",
    "address",
    "city",
    "phone",
  ];

  for (const field of requiredFields) {
    if (req.method === "PUT" && field === "password") continue;
    if (!req.body[field]) {
      return res
        .status(400)
        .json(msg.error(400, `${field} is missing from request`));
    }
  }

  const {
    firstname,
    surname,
    username,
    email,
    password,
    address,
    city,
    phone,
  } = req.body;

  // Collect all fields which are strings
  const stringFields = {
    firstname,
    surname,
    username,
    email,
    password,
    address,
    city,
  };

  // Loop through the stringFields object keys to check if they have values
  for (const [key, value] of Object.entries(stringFields)) {
    // Check if the request is a a PUT, if so it doens't need a password
    if (req.method === "PUT" && key === "password" && !value) continue;
    if (typeof value !== "string" || value.length < 2) {
      // In a registration if any fields are missing return an error
      return res
        .status(400)
        .json(
          msg.error(
            400,
            `${key} must be a valid string of at least 2 characters`,
          ),
        );
    }
  }

  // Validate email
  // Check email contains "@" and "." characters
  if (email.includes("@") && email.includes(".")) {
    // Get positions of symbols inside input
    const atPosition = email.indexOf("@");
    const dotPosition = email.indexOf(".");
    const charDistance = dotPosition - atPosition;
    const dotToEnd = email.length - dotPosition;
    // Check email has at least 2 characters between start and "@",
    // between "@" and "." and between "." and end. Also validates that @ appears before "."
    if (atPosition < 2 || charDistance < 3 || dotToEnd < 3) {
      return res.status(400).json(msg.error(400, "Invalid email address"));
    }
  } else {
    return res.status(400).json(msg.error(400, "Invalid email address"));
  }

  // Validate the phone number
  if (!phone || phone.toString().length < 3) {
    return res
      .status(400)
      .json(
        msg.error(
          400,
          "Phone number must be a valid number/string of at least 3 characters",
        ),
      );
  }

  console.log("Validation passed");
  next();
}

// Function to valid ID on request params
function checkIDParam(req, res, next) {
  const { id } = req.params;
  if (!id) {
    return res
      .status(400)
      .json(msg.error(400, "ID parameter must be provided"));
  }

  if (isNaN(id) || isNaN(parseInt(id))) {
    return res.status(400).json(msg.error(400, "ID must be a number"));
  }

  next();
}

// Validation for Product model
function checkProductInput(req, res, next) {
  if (!req.body) {
    return res.status(400).json(msg.error(400, "Request body is missing"));
  }

  const { name, price, quantity, brandId, categoryId } = req.body;

  if (!name || typeof name !== "string" || name.length < 2) {
    return res
      .status(400)
      .json(
        msg.error(
          400,
          "Product name must be a string of at least 2 characters",
        ),
      );
  }

  if (
    price === undefined ||
    isNaN(parseFloat(price)) ||
    parseFloat(price) < 0
  ) {
    return res
      .status(400)
      .json(msg.error(400, "Product price must be a non-negative number"));
  }

  if (
    quantity === undefined ||
    isNaN(parseInt(quantity)) ||
    parseInt(quantity) < 0
  ) {
    return res
      .status(400)
      .json(msg.error(400, "Product quantity must be a non-negative integer"));
  }

  if (!brandId || isNaN(parseInt(brandId))) {
    return res
      .status(400)
      .json(msg.error(400, "Valid brandId must be provided"));
  }

  if (!categoryId || isNaN(parseInt(categoryId))) {
    return res
      .status(400)
      .json(msg.error(400, "Valid categoryId must be provided"));
  }

  next();
}

// Validate inputs with only a "name"
function checkNameInput(req, res, next) {
  const { name } = req.body;
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return res
      .status(400)
      .json(msg.error(400, "Name must be a string of at least 2 characters"));
  }
  next();
}

// Validate cart input
function checkCartInput(req, res, next) {
  const { productId, quantity } = req.body;
  if (!productId || isNaN(parseInt(productId))) {
    return res.status(400).json(msg.error(400, "Valid productId is required"));
  }
  if (
    quantity !== undefined &&
    (isNaN(parseInt(quantity)) || parseInt(quantity) < 1)
  ) {
    return res
      .status(400)
      .json(msg.error(400, "Quantity must be a positive integer"));
  }
  next();
}

module.exports = {
  checkUserInput,
  checkIDParam,
  checkProductInput,
  checkNameInput,
  checkCartInput,
};
