// Service Payment (paiements) — ressource /payments du gateway.
const {makeResourceClient} = require('./apiClient');

module.exports = makeResourceClient('/payments');
