'use strict';

import logger from '../utils/logger.js';
import userStore from '../models/user-store.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const accounts = {
  loginView(request, response) {
    if (request.session.user) return response.redirect('/dashboard');
    response.render('login', { title: 'Login - CineMaksym', loggedIn: false });
  },

  registerView(request, response) {
    if (request.session.user) return response.redirect('/dashboard');
    response.render('register', { title: 'Register - CineMaksym', loggedIn: false });
  },

  async login(request, response) {
    const { email, password } = request.body;
    const user = await userStore.getUserByEmail(email);

    if (!user) {
      return response.render('login', {
        title: 'Login - CineMaksym',
        error: 'Invalid email or password.',
        loggedIn: false,
      });
    }

    let valid = false;
    try {
      valid = await bcrypt.compare(password, user.password);
    } catch (e) {
      valid = password === user.password;
    }

    if (!valid) {
      return response.render('login', {
        title: 'Login - CineMaksym',
        error: 'Invalid email or password.',
        loggedIn: false,
      });
    }

    request.session.user = { id: user.id, name: user.name, email: user.email, image: user.image || '' };
    logger.info(`User ${user.email} logged in`);
    response.redirect('/');
  },

  async register(request, response) {
    const { name, email, password, confirmPassword } = request.body;

    if (password !== confirmPassword) {
      return response.render('register', {
        title: 'Register - CineMaksym',
        error: 'Passwords do not match.',
        loggedIn: false,
      });
    }

    if (password.length < 6) {
      return response.render('register', {
        title: 'Register - CineMaksym',
        error: 'Password must be at least 6 characters.',
        loggedIn: false,
      });
    }

    const existing = await userStore.getUserByEmail(email);
    if (existing) {
      return response.render('register', {
        title: 'Register - CineMaksym',
        error: 'An account with this email already exists.',
        loggedIn: false,
      });
    }

    const imagePath = request.file ? '/uploads/' + request.file.filename : '';
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: uuidv4(),
      name,
      email,
      password: hashedPassword,
      image: imagePath,
      date: new Date(),
    };

    await userStore.addUser(newUser);
    logger.info(`New user registered: ${email}`);
    request.session.user = { id: newUser.id, name: newUser.name, email: newUser.email, image: newUser.image };
    response.redirect('/');
  },

  logout(request, response) {
    request.session.destroy();
    response.redirect('/login');
  },
};

export default accounts;
