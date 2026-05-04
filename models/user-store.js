'use strict';

import JsonStore from './json-store.js';

const userStore = {

  store: new JsonStore('./models/user-store.json', { users: [] }),
  collection: 'users',

  async getAllUsers() {
    return this.store.findAll(this.collection);
  },

  async getUserById(id) {
    return this.store.findOneBy(this.collection, (u) => u.id === id);
  },

  async getUserByEmail(email) {
    return this.store.findOneBy(this.collection, (u) => u.email === email);
  },

  async addUser(user) {
    await this.store.addCollection(this.collection, user);
  },

  async updateUser(id, updatedUser) {
    await this.store.editCollection(this.collection, id, updatedUser);
  },
};

export default userStore;
