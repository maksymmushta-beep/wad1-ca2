'use strict';

import JsonStore from './json-store.js';

const appStore = {

  store: new JsonStore('./models/app-store.json', { info: [] }),
  collection: 'info',

  async getAppInfo() {
    const all = await this.store.findAll(this.collection);
    return all[0];
  },
};

export default appStore;
