const jwt = require("jsonwebtoken");
const msg = require("../utils/resMaker.js");

function validateAuth(req, res, next) {
  if (!req.headers.authorization) {
    req.user = { username: "guest", role: 0 };
    return next();
  }
  try {
    const token = req.headers.authorization.split(" ")[1];

    if (!token) {
      req.user = { username: "guest", role: 0 };

      return next();
    }
    const data = jwt.verify(token, process.env.TOKEN_SECRET);
    req.user = data;
    return next();
  } catch (e) {
    req.user = { username: "guest", role: 0 };
    next();
  }
}

function checkUser(req, res, next) {
  if (!req.user || req.user.role === 0) {
    return res
      .status(401)
      .json(msg.error(401, "Only logged in users access this"));
  }
  next();
}

function checkAdmin(req, res, next) {
  if (req.user && req.user.role === 1) {
    return next();
  }
  return res
    .status(403)
    .json(msg.error(403, "Must be logged in as admin to access this"));
}

module.exports = { validateAuth, checkAdmin, checkUser };
