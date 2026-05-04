'use strict';

import express from 'express';
import routes from './routes.js';
import logger from './utils/logger.js';
import { create } from 'express-handlebars';
import bodyParser from 'body-parser';
import session from 'express-session';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));

app.use(session({
  secret: 'cinemaksym-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 },
}));

const handlebars = create({
  extname: '.hbs',
  helpers: {
    uppercase: (str) => str ? str.toUpperCase() : '',

    formatDate: (date) => {
      if (!date) return '';
      const d = new Date(date);
      return d.toLocaleDateString('en-IE', {
        weekday: 'long', year: 'numeric', month: 'long', day: '2-digit',
      });
    },

    stars: (rating) => {
      const r = Math.min(10, Math.max(0, parseInt(rating) || 0));
      return '★'.repeat(r) + '☆'.repeat(10 - r);
    },

    ratingColor: (rating) => {
      const r = parseInt(rating) || 0;
      if (r >= 8) return 'excellent';
      if (r >= 6) return 'good';
      if (r >= 4) return 'average';
      return 'poor';
    },

    eq: (a, b) => a === b,
    gt: (a, b) => a > b,
  },
});

app.engine('.hbs', handlebars.engine);
app.set('view engine', '.hbs');

app.use('/', routes);

app.listen(port, () => logger.info(`CineMaksym is running on port ${port}`));
