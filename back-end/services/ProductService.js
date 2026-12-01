const CRUDService = require("./CRUDService.js");

class ProductService extends CRUDService {
  constructor(db) {
    super(db, "Product");
  }

  async getAll() {
    const query =
      "SELECT products.id, products.name, products.brandId, brands.name AS brand, products.categoryId, categories.name AS category, products.description, products.price, products.quantity, products.isDeleted, products.createdAt, products.imgurl FROM products INNER JOIN brands ON products.brandId = brands.id INNER JOIN categories ON products.categoryId = categories.id;";
    const [results, metadata] = await this.db.sequelize.query(query);
    return results;
  }

  async getOne(id) {
    const query = `SELECT products.id, products.name, products.brandId, brands.name AS brand, products.categoryId, categories.name AS category, products.description, products.price, products.quantity, products.isDeleted, products.createdAt FROM products INNER JOIN brands ON products.brandId = brands.id INNER JOIN categories ON products.categoryId = categories.id WHERE products.id = ?;`;
    const [results, metadata] = await this.db.sequelize.query(query, {
      replacements: [id],
    });

    if (!results[0]) {
      return false;
    }

    return results[0];
  }

  async create(product) {
    const newProduct = await this.model.create({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      imgurl: product.imgurl,
      brandId: product.brandId,
      categoryId: product.categoryId,
      isDeleted: false,
    });
    return newProduct;
  }

  async update(product) {
    const updateProduct = await this.model.findOne({
      where: { id: product.id },
    });
    await updateProduct.update({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      imgurl: product.imgurl,
      brandId: product.brandId,
      categoryId: product.categoryId,
    });

    return updateProduct;
  }

  async delete(id) {
    const item = await this.model.findOne({ where: { id } });
    if (!item) {
      return false;
    }
    if (!item.isDeleted) {
      await item.update({ isDeleted: true });
    }
    return item;
  }

  async search(name, brandId, categoryId) {
    let query = `SELECT products.id, products.name, brands.name AS brand, categories.name AS category, products.description, products.price, products.quantity, products.isDeleted, products.createdAt, products.imgurl 
    FROM products 
    INNER JOIN brands ON products.brandId = brands.id 
    INNER JOIN categories ON products.categoryId = categories.id`;

    const conditions = [
      "(products.isDeleted = 0 OR products.isDeleted = false)",
    ];
    const replacements = [];

    if (name) {
      conditions.push("products.name LIKE ?");
      replacements.push(`%${name}%`);
    }

    if (brandId && brandId > 0) {
      conditions.push("products.brandId = ?");
      replacements.push(brandId);
    }

    if (categoryId && categoryId > 0) {
      conditions.push("products.categoryId = ?");
      replacements.push(categoryId);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    const [results, metadata] = await this.db.sequelize.query(query, {
      replacements: replacements,
    });

    return results;
  }

  async searchProducts({ query, brand, category, minPrice, maxPrice, limit }) {
    let whereClause =
      "WHERE (products.isDeleted = 0 OR products.isDeleted = false)";
    const replacements = [];

    if (query) {
      whereClause += " AND products.name LIKE ?";
      replacements.push(`%${query}%`);
    }

    if (brand) {
      whereClause += " AND brands.name = ?";
      replacements.push(brand);
    }

    if (category) {
      whereClause += " AND categories.name = ?";
      replacements.push(category);
    }

    if (minPrice !== undefined) {
      whereClause += " AND products.price >= ?";
      replacements.push(minPrice);
    }

    if (maxPrice !== undefined) {
      whereClause += " AND products.price <= ?";
      replacements.push(maxPrice);
    }

    const limitClause = limit ? `LIMIT ${limit}` : "";

    const sqlQuery = `
      SELECT products.id, products.name, brands.name AS brand, categories.name AS category, products.description, products.price, products.quantity, products.isDeleted, products.createdAt, products.imgurl
      FROM products
      INNER JOIN brands ON products.brandId = brands.id
      INNER JOIN categories ON products.categoryId = categories.id
      ${whereClause}
      ${limitClause};
    `;

    const [results, metadata] = await this.db.sequelize.query(sqlQuery, {
      replacements: replacements,
    });

    return results;
  }
}

module.exports = ProductService;
