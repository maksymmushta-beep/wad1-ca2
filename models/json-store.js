'use strict';

import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";

class JsonStore {
  constructor(file, defaults) {
    this.db = new Low(new JSONFile(file), defaults);
    this._ready = this.db.read().then(() => {
      // Ensure all default keys exist
      if (this.db.data === null) this.db.data = defaults;
      Object.keys(defaults).forEach(k => {
        if (!this.db.data[k]) this.db.data[k] = defaults[k];
      });
    });
  }

  async _ensure() {
    await this._ready;
  }

  async findAll(collection) {
    await this._ensure();
    return this.db.data[collection] || [];
  }

  async findBy(collection, filter) {
    await this._ensure();
    return (this.db.data[collection] || []).filter(filter);
  }

  async findOneBy(collection, filter) {
    await this._ensure();
    return (this.db.data[collection] || []).find(filter);
  }

  async addCollection(collection, obj) {
    await this._ensure();
    this.db.data[collection].push(obj);
    await this.db.write();
  }

  async addItem(collection, id, arr, obj) {
    await this._ensure();
    const item = this.db.data[collection].find((c) => c.id === id);
    if (item) { item[arr].push(obj); await this.db.write(); }
  }

  async removeCollection(collection, obj) {
    await this._ensure();
    const index = this.db.data[collection].indexOf(obj);
    if (index > -1) { this.db.data[collection].splice(index, 1); }
    await this.db.write();
  }

  async removeItem(collection, id, arr, itemId) {
    await this._ensure();
    const item = this.db.data[collection].find((c) => c.id === id);
    if (item) {
      const idx = item[arr].findIndex((i) => i.id === itemId);
      if (idx > -1) item[arr].splice(idx, 1);
      await this.db.write();
    }
  }

  async editCollection(collection, id, obj) {
    await this._ensure();
    const index = this.db.data[collection].findIndex((c) => c.id === id);
    if (index > -1) { this.db.data[collection].splice(index, 1, obj); }
    await this.db.write();
  }

  async editItem(collection, id, itemId, arr, obj) {
    await this._ensure();
    const parent = this.db.data[collection].find((c) => c.id === id);
    if (parent) {
      const idx = parent[arr].findIndex((i) => i.id === itemId);
      if (idx > -1) parent[arr].splice(idx, 1, obj);
      await this.db.write();
    }
  }
}

export default JsonStore;
