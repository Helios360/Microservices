// Service Inventory (catalogue des livres) — ressource /inventory du gateway.
const {makeResourceClient} = require('./apiClient');

module.exports = makeResourceClient('/inventory');
