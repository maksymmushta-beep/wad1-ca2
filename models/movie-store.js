'use strict';

import JsonStore from './json-store.js';

const movieStore = {

  store: new JsonStore('./models/movie-store.json', { movieCollection: [] }),
  collection: 'movieCollection',
  array: 'movies',

  async getAllCategories() {
    return this.store.findAll(this.collection);
  },

  async getCategoriesByUser(userId) {
    return this.store.findBy(this.collection, (cat) => cat.userId === userId);
  },

  async getCategory(id) {
    return this.store.findOneBy(this.collection, (cat) => cat.id === id);
  },

  async addCategory(category) {
    await this.store.addCollection(this.collection, category);
  },

  async removeCategory(id) {
    const cat = await this.getCategory(id);
    if (cat) await this.store.removeCollection(this.collection, cat);
  },

  async updateCategory(id, updatedCat) {
    await this.store.editCollection(this.collection, id, updatedCat);
  },

  async addMovie(categoryId, movie) {
    await this.store.addItem(this.collection, categoryId, this.array, movie);
  },

  async removeMovie(categoryId, movieId) {
    await this.store.removeItem(this.collection, categoryId, this.array, movieId);
  },

  async updateMovie(categoryId, movieId, updatedMovie) {
    await this.store.editItem(this.collection, categoryId, movieId, this.array, updatedMovie);
  },

  async searchCategories(userId, searchTerm) {
    const userCats = await this.getCategoriesByUser(userId);
    return userCats.filter(cat =>
      cat.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  },
};

export default movieStore;
