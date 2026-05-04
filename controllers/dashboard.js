'use strict';

import logger from '../utils/logger.js';
import movieStore from '../models/movie-store.js';
import { v4 as uuidv4 } from 'uuid';

const dashboard = {
  async index(request, response) {
    if (!request.session.user) return response.redirect('/login');
    logger.info('Dashboard page loading!');

    const user = request.session.user;
    const searchTerm = request.query.searchTerm || '';
    const sortField = request.query.sort || '';
    const order = request.query.order === 'desc' ? -1 : 1;

    let categories = searchTerm
      ? await movieStore.searchCategories(user.id, searchTerm)
      : await movieStore.getCategoriesByUser(user.id);

    if (sortField) {
      categories = categories.slice().sort((a, b) => {
        if (sortField === 'title') return a.title.localeCompare(b.title) * order;
        if (sortField === 'movies') return (a.movies.length - b.movies.length) * order;
        return 0;
      });
    }

    const viewData = {
      title: 'CineMaksym Dashboard',
      categories,
      search: searchTerm,
      titleSelected: sortField === 'title',
      moviesSelected: sortField === 'movies',
      ascSelected: request.query.order === 'asc',
      descSelected: request.query.order === 'desc',
      user,
      loggedIn: true,
    };

    response.render('dashboard', viewData);
  },

  async addCategory(request, response) {
    if (!request.session.user) return response.redirect('/login');
    const user = request.session.user;
    const imagePath = request.file ? '/uploads/' + request.file.filename : '';

    const newCategory = {
      id: uuidv4(),
      title: request.body.title,
      image: imagePath,
      date: new Date(),
      userId: user.id,
      movies: [],
    };

    await movieStore.addCategory(newCategory);
    response.redirect('/dashboard');
  },

  async deleteCategory(request, response) {
    if (!request.session.user) return response.redirect('/login');
    const catId = request.params.id;
    logger.debug(`Deleting category ${catId}`);
    await movieStore.removeCategory(catId);
    response.redirect('/dashboard');
  },
};

export default dashboard;
