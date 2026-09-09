class CRUDService {
  constructor(db, model) {
    this.db = db;
    this.model = db[model];
  }

  async getAll() {
    const allItems = await this.model.findAll();
    return allItems;
  }

  async count() {
    const count = await this.model.count();
    return count;
  }

  async getOne(id) {
    const item = await this.model.findOne({ where: { id } });
    if (!item) {
      return false;
    }
    return item;
  }

  async create(item) {
    const newItem = await this.model.create(item);
    return newItem;
  }

  async update(item) {
    const updateItem = await this.getOne(item.id);
    if (!updateItem) {
      return false;
    }
    await updateItem.update(item);
    return updateItem;
  }

  async delete(id) {
    const item = await this.getOne(id);
    if (!item) {
      return false;
    }
    await item.destroy();
    return true;
  }
}

module.exports = CRUDService;
