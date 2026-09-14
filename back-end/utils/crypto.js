const crypto = require("crypto");

function generateSecret() {
  return crypto.randomBytes(32).toString("hex");
}

// console.log(generateSecret());

function hashPassword(pw, salt) {
  return crypto.pbkdf2Sync(pw, salt, 1000, 64, "sha256").toString("hex");
}

module.exports = { hashPassword };
