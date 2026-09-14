const crypto = require("crypto");
const { hashPassword } = require("../utils/crypto.js");
const jwt = require("jsonwebtoken");
const { Sequelize } = require("sequelize");
const Op = Sequelize.Op || {
  or: "$or",
  and: "$and",
  like: "$like",
  eq: "$eq",
  ne: "$ne",
};

const CRUDService = require("./CRUDService.js");
const { Membership } = require("../models/index.js");

class UserService extends CRUDService {
  constructor(db) {
    super(db, "User");
  }

  async getByUsernameOrEmail(username) {
    if (!username || typeof username !== "string") {
      return false;
    }
    const cleanUsername = username.trim();
    const outputUser = await this.model.findOne({
      where: {
        [Op.or]: [{ email: cleanUsername }, { username: cleanUsername }],
      },
    });
    if (outputUser) {
      return outputUser;
    }
    return false;
  }

  async getOne(id) {
    return await this.getOneById(id);
  }

  async getOneById(id) {
    const outputUser = await this.model.findOne({
      where: { id },
      include: Membership,
    });
    if (outputUser) {
      return outputUser;
    }
    return false;
  }

  async checkExisting(email, username) {
    const check = await this.model.findOne({
      where: { [Op.or]: [{ email: email }, { username: username }] },
    });
    if (check) {
      return true;
    } else {
      return false;
    }
  }

  async create(user) {
    const {
      firstname,
      surname,
      username,
      email,
      password,
      address,
      city,
      phone,
    } = user;

    const checkExisting = await this.checkExisting(user.email, user.username);
    if (checkExisting) {
      return false;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const encryptedPassword = hashPassword(password, salt);
    const newUser = await this.model.create({
      firstname,
      surname,
      username,
      email,
      password: encryptedPassword,
      address,
      city,
      phone,
      salt,
      roleId: 2,
      membershipId: 1,
    });
    if (this.db.Cart) {
      await this.db.Cart.create({ userId: newUser.id });
    }
    return newUser;
  }

  async login(username, password) {
    const user = await this.validate(username, password);
    if (user) {
      const payload = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.roleId,
      };
      const token = jwt.sign(payload, process.env.TOKEN_SECRET, {
        expiresIn: "2h",
      });
      return { id: user.id, username: user.username, email: user.email, token };
    } else {
      return false;
    }
  }

  async validate(username, password) {
    const dbUser = await this.getByUsernameOrEmail(username);

    if (!dbUser) {
      return false;
    }
    const encryptedPassword = hashPassword(password, dbUser.salt);
    if (encryptedPassword === dbUser.password) {
      return dbUser;
    } else {
      return false;
    }
  }

  async getBestStatus(totalItems) {
    const statuses = await this.db.Membership.findAll({
      order: [["threshold", "DESC"]],
    });

    if (statuses.length === 0) return null;

    let bestStatus = statuses[statuses.length - 1]; // Default to lowest threshold
    const numericTotal = Number(totalItems);

    for (const status of statuses) {
      if (numericTotal >= Number(status.threshold)) {
        bestStatus = status;
        break;
      }
    }
    return bestStatus;
  }

  async updateMembership(userId, totalItems) {
    const bestStatus = await this.getBestStatus(totalItems);

    if (bestStatus) {
      await this.model.update(
        { membershipId: bestStatus.id },
        { where: { id: userId } },
      );
    }

    return bestStatus;
  }
}

module.exports = UserService;
