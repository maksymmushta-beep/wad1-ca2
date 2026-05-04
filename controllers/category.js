'use strict';

import logger from '../utils/logger.js';
import movieStore from '../models/movie-store.js';
import { v4 as uuidv4 } from 'uuid';

const category = {
  async view(request, response) {
    if (!request.session.user) return response.redirect('/login');
    const catId = request.params.id;
    logger.debug(`Category id = ${catId}`);

    const cat = await movieStore.getCategory(catId);
    if (!cat) return response.redirect('/dashboard');

    const viewData = {
      title: cat.title,
      category: cat,
      user: request.session.user,
      loggedIn: true,
    };

    response.render('category', viewData);
  },

  async addMovie(request, response) {
    if (!request.session.user) return response.redirect('/login');
    const catId = request.params.id;
    const imagePath = request.file ? '/uploads/' + request.file.filename : '';

    const newMovie = {
      id: uuidv4(),
      title: request.body.title,
      year: parseInt(request.body.year) || new Date().getFullYear(),
      rating: parseInt(request.body.rating) || 5,
      image: imagePath,
    };

    await movieStore.addMovie(catId, newMovie);
    response.redirect('/category/' + catId);
  },

  async deleteMovie(request, response) {
    if (!request.session.user) return response.redirect('/login');
    const catId = request.params.id;
    const movieId = request.params.movieid;
    logger.debug(`Deleting movie ${movieId} from category ${catId}`);
    await movieStore.removeMovie(catId, movieId);
    response.redirect('/category/' + catId);
  },

  async updateMovie(request, response) {
    if (!request.session.user) return response.redirect('/login');
    const catId = request.params.id;
    const movieId = request.params.movieid;
    const imagePath = request.file ? '/uploads/' + request.file.filename : (request.body.existingImage || '');

    const updatedMovie = {
      id: movieId,
      title: request.body.title,
      year: parseInt(request.body.year) || new Date().getFullYear(),
      rating: parseInt(request.body.rating) || 5,
      image: imagePath,
    };

    await movieStore.updateMovie(catId, movieId, updatedMovie);
    response.redirect('/category/' + catId);
  },
};

export default category;
