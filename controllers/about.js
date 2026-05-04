'use strict';

import logger from '../utils/logger.js';
import appStore from '../models/app-store.js';
import movieStore from '../models/movie-store.js';
import userStore from '../models/user-store.js';

const about = {
  async index(request, response) {
    logger.info('About page loading');

    const loggedIn = !!request.session.user;
    const user = request.session.user || null;

    const allCats = await movieStore.getAllCategories();
    const allUsers = await userStore.getAllUsers();
    const totalMovies = allCats.reduce((sum, c) => sum + c.movies.length, 0);
    const avgMovies = allCats.length > 0 ? (totalMovies / allCats.length).toFixed(1) : '0';

    const maxMovies = allCats.length > 0 ? Math.max(...allCats.map(c => c.movies.length)) : 0;
    const minMovies = allCats.length > 0 ? Math.min(...allCats.map(c => c.movies.length)) : 0;
    const mostCat = allCats.find(c => c.movies.length === maxMovies);
    const leastCat = allCats.find(c => c.movies.length === minMovies);

    let topUser = 'N/A';
    let topUserCount = 0;
    for (const u of allUsers) {
      const count = allCats.filter(c => c.userId === u.id).length;
      if (count > topUserCount) { topUserCount = count; topUser = u.name; }
    }

    let userStats = null;
    if (loggedIn) {
      const userCats = await movieStore.getCategoriesByUser(user.id);
      const userMovies = userCats.reduce((sum, c) => sum + c.movies.length, 0);
      const uMax = userCats.length > 0 ? Math.max(...userCats.map(c => c.movies.length)) : 0;
      const uMin = userCats.length > 0 ? Math.min(...userCats.map(c => c.movies.length)) : 0;
      const uAvg = userCats.length > 0 ? (userMovies / userCats.length).toFixed(1) : '0';
      const uMostCat = userCats.find(c => c.movies.length === uMax);
      const uLeastCat = userCats.find(c => c.movies.length === uMin);

      userStats = {
        totalCategories: userCats.length,
        totalMovies: userMovies,
        avgMovies: uAvg,
        mostMovies: uMax,
        leastMovies: uMin,
        mostCategory: uMostCat ? uMostCat.title : 'N/A',
        leastCategory: uLeastCat ? uLeastCat.title : 'N/A',
      };
    }

    const viewData = {
      title: 'About - CineMaksym',
      info: await appStore.getAppInfo(),
      loggedIn,
      user,
      userStats,
      globalStats: {
        totalUsers: allUsers.length,
        totalCategories: allCats.length,
        totalMovies,
        avgMovies,
        mostMovies: maxMovies,
        leastMovies: minMovies,
        mostCategory: mostCat ? mostCat.title : 'N/A',
        leastCategory: leastCat ? leastCat.title : 'N/A',
        topUser,
        topUserCount,
      },
    };

    response.render('about', viewData);
  },
};

export default about;
