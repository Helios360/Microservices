// Service Order (commandes) — ressource /orders du gateway.
const {makeResourceClient} = require('./apiClient');

module.exports = makeResourceClient('/orders');
