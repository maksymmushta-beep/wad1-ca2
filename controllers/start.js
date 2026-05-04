'use strict';

import logger from '../utils/logger.js';
import appStore from '../models/app-store.js';
import movieStore from '../models/movie-store.js';

const start = {
  async createView(request, response) {
    logger.info('Start page loading!');

    const loggedIn = !!request.session.user;
    const user = request.session.user || null;

    let userStats = null;
    if (loggedIn) {
      const userCats = await movieStore.getCategoriesByUser(user.id);
      const totalMovies = userCats.reduce((sum, c) => sum + c.movies.length, 0);
      const maxMovies = userCats.length > 0 ? Math.max(...userCats.map(c => c.movies.length)) : 0;
      const minMovies = userCats.length > 0 ? Math.min(...userCats.map(c => c.movies.length)) : 0;
      const avgMovies = userCats.length > 0 ? (totalMovies / userCats.length).toFixed(1) : '0';
      const richestCat = userCats.find(c => c.movies.length === maxMovies);
      const leanestCat = userCats.find(c => c.movies.length === minMovies);

      userStats = {
        totalCategories: userCats.length,
        totalMovies,
        avgMovies,
        mostMovies: maxMovies,
        leastMovies: minMovies,
        richestCategory: richestCat ? richestCat.title : 'N/A',
        leanestCategory: leanestCat ? leanestCat.title : 'N/A',
      };
    }

    const viewData = {
      title: 'CineMaksym - Your Movie Collection',
      info: await appStore.getAppInfo(),
      loggedIn,
      user,
      userStats,
    };

    response.render('start', viewData);
  },
};

export default start;
