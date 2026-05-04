'use strict';

import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from './utils/logger.js';

import start from './controllers/start.js';
import dashboard from './controllers/dashboard.js';
import category from './controllers/category.js';
import about from './controllers/about.js';
import accounts from './controllers/accounts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public/uploads')),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

const router = express.Router();

// Home / Start
router.get('/', start.createView);

// Auth
router.get('/login', accounts.loginView);
router.get('/register', accounts.registerView);
router.post('/login', upload.single('image'), accounts.login);
router.post('/register', upload.single('image'), accounts.register);
router.get('/logout', accounts.logout);

// Dashboard
router.get('/dashboard', dashboard.index);
router.post('/dashboard/addcategory', upload.single('image'), dashboard.addCategory);
router.get('/dashboard/deletecategory/:id', dashboard.deleteCategory);

// Category / Movies
router.get('/category/:id', category.view);
router.post('/category/:id/addmovie', upload.single('image'), category.addMovie);
router.get('/category/:id/deletemovie/:movieid', category.deleteMovie);
router.post('/category/:id/updatemovie/:movieid', upload.single('image'), category.updateMovie);

// About
router.get('/about', about.index);

// Error
router.get('/error', (req, res) => res.status(404).end('Page not found.'));

export default router;
