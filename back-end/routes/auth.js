const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { validateAuth, checkAdmin } = require("../middleware/auth.js");
const { checkUserInput, checkIDParam } = require("../middleware/userInput.js");
const db = require("../models/index.js");
const UserService = require("../services/UserService.js");
const msg = require("../utils/resMaker.js");
const userService = new UserService(db);
const { Sequelize } = require("sequelize");
const Op = Sequelize.Op || {
  or: "$or",
  and: "$and",
  like: "$like",
  eq: "$eq",
  ne: "$ne",
};

router.get("/", validateAuth, checkAdmin, (req, res) => {
  // #swagger.tags = ['Users']
  // #swagger.description = "Get request to validate admin access to protected front end pages."
  res.json(msg.success("Admin validated"));
});

router.post("/register", checkUserInput, async (req, res) => {
  /*
  #swagger.tags = ['Users']
  #swagger.description = "Post request for new users to register"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $firstname: "Joe",
      $surname: "Bloggs",
      $email: "jbloggs@email.com",
      $username: "jbloggs123",
      $password: "password123",
      $address: "123 Example Street",
      $city: "Oslo",
      $phone: "1234567890"
      }
    }
  }
   */
  try {
    const user = req.body;
    const newUser = await userService.create(user);
    if (newUser) {
      return res.json(
        msg.success({
          result: "User registered successfully",
          user: { username: newUser.username, email: newUser.email },
        }),
      );
    }
    return res.status(400).json(msg.error(400, "User already exists"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.post("/login", async (req, res) => {
  /*
  #swagger.tags = ['Users']
  #swagger.description = "Post request to log in with username/email and password"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $username: "jbloggs123",
      $password: "password123"
      }
    }
  }
   */
  try {
    const { username, password } = req.body;
    if (
      !username ||
      !password ||
      typeof username != "string" ||
      typeof password != "string"
    ) {
      return res
        .status(400)
        .json(
          msg.error(
            400,
            "Username and password are required and must be strings",
          ),
        );
    }
    const user = await userService.login(username, password);
    if (user) {
      return res.json(msg.success({ result: "Log in successful", user }));
    }
    res.status(401).json(msg.error(401, "Invalid username and password"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

// User management

router.get("/users", validateAuth, checkAdmin, async (req, res) => {
  /**
  #swagger.tags = ['Users']
  #swagger.description = "Return all current users. Admin protected"
   */
  try {
    const allUsers = await userService.getAll();
    if (allUsers.length > 0) {
      const data = { result: "Fetched all users", users: allUsers };
      return res.json(msg.success(data));
    }
    res.status(404).json(msg.error(404, "No users found"));
  } catch (e) {
    console.log(e);
    res.status(500).json(msg.serverErr());
  }
});

router.get(
  "/users/:id",
  validateAuth,
  checkAdmin,
  checkIDParam,
  async (req, res) => {
    /**
  #swagger.tags = ['Users']
  #swagger.description = "Return a single user using their ID. Admin protected"
   */

    try {
      const { id } = req.params;
      const findUser = await userService.getOne(id);
      if (findUser) {
        const data = { result: "Found user by ID", user: findUser };
        return res.json(msg.success(data));
      }
      res.status(404).json(msg.error(404, "User not found"));
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

router.put(
  "/users",
  validateAuth,
  checkAdmin,
  checkUserInput,
  async (req, res) => {
    /*
  #swagger.tags = ['Users']
  #swagger.description = "User management - Edit the information for a single user. Admin protected"
  #swagger.parameters["body"] = {
    in: "body",
    required: true,
    schema: {
      $id: 1,
      $firstname: "Joe",
      $surname: "Bloggs",
      $email: "jbloggs@email.com",
      $username: "jbloggs123",
      $address: "123 Example Street",
      $city: "Oslo",
      $phone: "1234567890",
      $roleId: 2
      }
      }
      }
      */
    try {
      const user = req.body;

      // Validate user

      if (!user.id || isNaN(parseInt(user.id))) {
        return res
          .status(400)
          .json(msg.error(400, "User ID must be a valid number"));
      }
      if (!user.roleId || isNaN(parseInt(user.roleId))) {
        return res
          .status(400)
          .json(msg.error(400, "Role ID must be a valid number"));
      }

      const updateUser = await userService.update(user);
      if (updateUser) {
        return res.json(msg.success({ result: "User successfully updated" }));
      }
      return res.status(404).json(msg.error(404, "User not found"));
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

router.delete(
  "/users/:id",
  validateAuth,
  checkAdmin,
  checkIDParam,
  async (req, res) => {
    /**
  #swagger.tags = ['Users']
  #swagger.description = "Delete a single user using their ID. Admin protected"
   */

    try {
      const { id } = req.params;
      const deleteUser = await userService.delete(id);
      if (deleteUser) {
        res.json(msg.success({ result: "User deleted successfully" }));
      } else {
        res.status(404).json(msg.error(404, "User not found"));
      }
    } catch (e) {
      console.log(e);
      res.status(500).json(msg.serverErr());
    }
  },
);

module.exports = router;
