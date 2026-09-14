const request = require("supertest");
const db = require("../models/index.js");

jest.mock("../models/index.js", () => ({
  Brand: { findOne: jest.fn(), create: jest.fn() },
  Category: { findOne: jest.fn(), create: jest.fn() },
  Product: { findOne: jest.fn(), create: jest.fn() },
  User: { findOne: jest.fn(), create: jest.fn() },
  Cart: { create: jest.fn(), findOne: jest.fn() },
  sequelize: { query: jest.fn() },
}));

jest.mock("../middleware/auth", () => ({
  validateAuth: jest.fn((req, res, next) => next()),
  checkAdmin: jest.fn((req, res, next) => next()),
  checkUser: jest.fn((req, res, next) => next()),
}));

const app = require("../app.js");
const { validateAuth } = require("../middleware/auth.js");

beforeEach(() => {
  jest.clearAllMocks();
});

// Initialize test variables
let TEST_CATEGORY, TEST_BRAND, TEST_PRODUCT;

// TEST 1: Add a category with the name TEST_CATEGORY
test("Add a category with the name TEST_CATEGORY", async () => {
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { username: "mock_admin", role: 1 };
    next();
  });

  const mockCategory = { id: 1, name: "TEST_CATEGORY" };
  db.Category.create.mockResolvedValue(mockCategory);

  const res = await request(app)
    .post("/categories")
    .send({ name: "TEST_CATEGORY" });

  // Check response messages
  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Successfully created new category");

  // Check data is in response
  expect(res.body.data).toBeDefined();

  //Check returned object
  expect(res.body.data.category).toStrictEqual(mockCategory);

  //Check that service function was called correctly
  expect(db.Category.create).toHaveBeenCalledWith(
    expect.objectContaining({ name: "TEST_CATEGORY" }),
  );

  // Use mockCategory in other tests
  TEST_CATEGORY = mockCategory;
});

// TEST 2 Add a brand with the name TEST_BRAND

test("Add a brand with the name TEST_BRAND", async () => {
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { username: "mock_admin", role: 1 };
    next();
  });

  const mockBrand = { id: 1, name: "TEST_BRAND" };
  db.Brand.create.mockResolvedValue(mockBrand);

  const res = await request(app).post("/brands").send({ name: "TEST_BRAND" });

  // console.log(res);

  // Check response messages
  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Successfully created new brand");

  // Check data is in response
  expect(res.body.data).toBeDefined();

  //Check returned object
  expect(res.body.data.brand).toStrictEqual(mockBrand);

  //Check that service function was called correctly
  expect(db.Brand.create).toHaveBeenCalledWith(
    expect.objectContaining({ name: "TEST_BRAND" }),
  );

  //Output for next test
  TEST_BRAND = mockBrand;
});

// TEST 3 Add a product with the name TEST_PRODUCT, brand must be TEST_BRAND,
// and category must be TEST_CATEGORY, quantity 10, price 99.99.

test("Add a product with TEST_CATEGORY & TEST_BRAND, quantity 10, price 99.99", async () => {
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { username: "mock_admin", role: 1 };
    next();
  });

  const mockProduct = {
    id: 1,
    name: "TEST_PRODUCT",
    description: "A test product",
    price: 99.99,
    quantity: 10,
    imgurl: "http://example.com/image.png",
    brandId: TEST_BRAND.id,
    categoryId: TEST_CATEGORY.id,
    isDeleted: false,
  };

  db.Product.create.mockResolvedValue(mockProduct);

  const res = await request(app).post("/products").send({
    name: "TEST_PRODUCT",
    description: "A test product",
    price: 99.99,
    quantity: 10,
    imgurl: "http://example.com/image.png",
    brandId: TEST_BRAND.id,
    categoryId: TEST_CATEGORY.id,
  });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Successfully created a new product");

  expect(res.body.data.product).toStrictEqual(mockProduct);

  expect(db.Product.create).toHaveBeenCalledWith(
    expect.objectContaining({
      name: "TEST_PRODUCT",
      brandId: TEST_BRAND.id,
      categoryId: TEST_CATEGORY.id,
    }),
  );

  TEST_PRODUCT = res.body.data.product;
});

// TEST 4: Get the test product
test("Get the newly created TEST_PRODUCT with all the information, including category and brand name", async () => {
  const mockRawProduct = {
    id: TEST_PRODUCT.id,
    name: TEST_PRODUCT.name,
    brand: "TEST_BRAND",
    category: "TEST_CATEGORY",
    description: TEST_PRODUCT.description,
    price: TEST_PRODUCT.price,
    quantity: TEST_PRODUCT.quantity,
    isDeleted: TEST_PRODUCT.isDeleted,
    createdAt: new Date().toISOString(),
  };

  db.sequelize.query.mockResolvedValue([[mockRawProduct], {}]);

  const res = await request(app).get(`/products/${TEST_PRODUCT.id}`);

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Retrieved product successfully");
  expect(res.body.data.data).toStrictEqual(mockRawProduct);

  expect(db.sequelize.query).toHaveBeenCalledWith(
    expect.stringContaining("WHERE products.id = ?"),
    expect.objectContaining({ replacements: [TEST_PRODUCT.id.toString()] }),
  );
});

// TEST 5: Update the test category name
test("Update category name to TEST_CATEGORY2", async () => {
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { username: "mock_admin", role: 1 };
    next();
  });

  const mockUpdate = { id: TEST_CATEGORY.id, name: "TEST_CATEGORY2" };

  // Create the instance mock
  const mockInstance = {
    ...TEST_CATEGORY,
    // When update() is called, mutate the object properties to mimic Sequelize behavior
    update: jest.fn().mockImplementation(async (newData) => {
      Object.assign(mockInstance, newData);
      return mockInstance;
    }),
  };

  db.Category.findOne.mockResolvedValue(mockInstance);

  const res = await request(app)
    .put("/categories")
    .send({ id: TEST_CATEGORY.id, name: "TEST_CATEGORY2" });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Retrieved category");
  expect(res.body.data.category.name).toBe("TEST_CATEGORY2");

  expect(db.Category.findOne).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id: TEST_CATEGORY.id } }),
  );

  TEST_CATEGORY = res.body.data.category;
});

// TEST 6: Update the test brand name
test("Update brand name to TEST_BRAND2", async () => {
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { username: "mock_admin", role: 1 };
    next();
  });

  const mockUpdate = { id: TEST_BRAND.id, name: "TEST_BRAND2" };

  //Create the instance mock
  const mockInstance = {
    ...TEST_BRAND,
    // When update() is called, mutate the object properties to mimic Sequelize behavior
    update: jest.fn().mockImplementation(async (newData) => {
      Object.assign(mockInstance, newData);
      return mockInstance;
    }),
  };

  db.Brand.findOne.mockResolvedValue(mockInstance);

  const res = await request(app)
    .put("/brands")
    .send({ id: TEST_BRAND.id, name: "TEST_BRAND2" });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Successfully updated brand");
  expect(res.body.data.brand.name).toBe("TEST_BRAND2");

  expect(db.Brand.findOne).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id: TEST_BRAND.id } }),
  );

  TEST_BRAND = res.body.data.brand;
});

// TEST 7: Re-get the test product and verify it reflects updated brand/category names
test("Get the product TEST_PRODUCT with all the information, including the category and brand name.", async () => {
  const mockRawProduct = {
    id: TEST_PRODUCT.id,
    name: TEST_PRODUCT.name,
    brand: TEST_BRAND.name,
    category: TEST_CATEGORY.name,
    description: TEST_PRODUCT.description,
    price: TEST_PRODUCT.price,
    quantity: TEST_PRODUCT.quantity,
    isDeleted: TEST_PRODUCT.isDeleted,
    createdAt: new Date().toISOString(),
  };

  db.sequelize.query.mockResolvedValue([[mockRawProduct], {}]);

  const res = await request(app).get(`/products/${TEST_PRODUCT.id}`);

  // Check return messages
  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  // Check the name changes
  expect(res.body.data.data.brand).toBe("TEST_BRAND2");
  expect(res.body.data.data.category).toBe("TEST_CATEGORY2");

  // Check the returned object
  expect(res.body.data.data).toStrictEqual(mockRawProduct);
});

// TEST 8 Delete the new product
test("Delete the TEST_PRODUCT", async () => {
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { username: "mock_admin", role: 1 };
    next();
  });

  const mockInstance = {
    ...TEST_PRODUCT,
    update: jest.fn().mockImplementation(async (newData) => {
      Object.assign(mockInstance, newData);
      return mockInstance;
    }),
  };

  db.Product.findOne.mockResolvedValue(mockInstance);

  const res = await request(app).delete(`/products/${TEST_PRODUCT.id}`);

  //Check the returned messages
  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.result).toBe("Product deleted");

  // Verify the soft-delete
  expect(res.body.data.deleted.isDeleted).toBe(true);

  // Check the DB interaction where called correctly
  expect(db.Product.findOne).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id: TEST_PRODUCT.id.toString() } }),
  );
  expect(mockInstance.update).toHaveBeenCalledWith(
    expect.objectContaining({ isDeleted: true }),
  );
});

// TEST 9 Register a new user with email containing dots prior to @ (e.g., john.doe@email.com)
test("User signup succeeds for email with dot before @", async () => {
  const mockUser = {
    id: 1,
    firstname: "John",
    surname: "Doe",
    username: "johndoe123",
    email: "john.doe@email.com",
    address: "123 Street",
    city: "Oslo",
    phone: "12345678",
  };

  db.User.findOne.mockResolvedValue(null);
  db.User.create.mockResolvedValue(mockUser);
  if (!db.Cart) db.Cart = { create: jest.fn() };
  db.Cart.create.mockResolvedValue({ id: 1, userId: 1 });

  const res = await request(app).post("/auth/register").send({
    firstname: "John",
    surname: "Doe",
    username: "johndoe123",
    email: "john.doe@email.com",
    password: "password123",
    address: "123 Street",
    city: "Oslo",
    phone: "12345678",
  });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(res.body.data.user.email).toBe("john.doe@email.com");
});

// TEST 10 Search for products excludes deleted items
test("Search query excludes deleted items", async () => {
  db.sequelize.query.mockResolvedValue([[], {}]);

  const res = await request(app).post("/search").send({ name: "Phone" });

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("success");
  expect(db.sequelize.query).toHaveBeenCalledWith(
    expect.stringContaining("products.isDeleted = 0 OR products.isDeleted = false"),
    expect.any(Object),
  );
});

// TEST 11 Checkout fails gracefully when item stock is insufficient
test("Checkout returns 400 error when stock is insufficient", async () => {
  const { validateAuth, checkUser } = require("../middleware/auth.js");
  validateAuth.mockImplementation((req, res, next) => {
    req.user = { id: 1, username: "testuser", role: 2 };
    next();
  });
  checkUser.mockImplementation((req, res, next) => next());

  if (!db.Cart) db.Cart = { findOne: jest.fn() };
  if (!db.CartItem) db.CartItem = { sum: jest.fn() };
  if (!db.OrderItem) db.OrderItem = { sum: jest.fn() };

  db.Cart.findOne.mockResolvedValue({
    id: 1,
    userId: 1,
    cartItems: [{ productId: 10, quantity: 100 }],
    get: () => ({ id: 1, userId: 1, cartItems: [{ productId: 10, quantity: 100 }] }),
  });
  db.OrderItem.sum.mockResolvedValue(0);
  db.Membership = { findAll: jest.fn().mockResolvedValue([{ id: 1, threshold: 0, discount: 0 }]) };

  db.Product.findOne.mockResolvedValue({
    id: 10,
    name: "Low Stock Item",
    quantity: 5,
    isDeleted: false,
  });

  const res = await request(app).get("/cart/checkout/now");

  expect(res.statusCode).toBe(400);
  expect(res.body.status).toBe("error");
  expect(res.body.data.result).toContain("Insufficient stock");
});



