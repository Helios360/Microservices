// Fabrique de clients HTTP CRUD vers l'API Gateway.
// Tous les appels partent vers le gateway (config.gatewayUrl) qui route ensuite
// chaque préfixe (/inventory, /orders, /payments) vers le bon microservice.
//
// Note : les opérations « collection » (liste, création) ciblent `${resource}/`
// avec un slash final, car le gateway ne route le préfixe nu qu'avec ce slash
// (LoopBack accepte ensuite `/books/` comme `/books`).
const axios = require('axios');
const config = require('../config');

// Client axios partagé, pré-configuré sur l'URL du gateway.
const client = axios.create({
  baseURL: config.gatewayUrl,
  timeout: 5000,
  headers: {'Content-Type': 'application/json'},
});

/**
 * Construit un client CRUD pour une ressource exposée par le gateway.
 * @param {string} resource préfixe de la ressource, ex: '/inventory'
 */
function makeResourceClient(resource) {
  return {
    // GET /resource — liste tous les éléments
    async list() {
      const {data} = await client.get(`${resource}/`);
      return data;
    },

    // GET /resource/{id} — récupère un élément par son identifiant
    async getById(id) {
      const {data} = await client.get(`${resource}/${id}`);
      return data;
    },

    // POST /resource — crée un nouvel élément
    async create(payload) {
      const {data} = await client.post(`${resource}/`, payload);
      return data;
    },

    // PATCH /resource/{id} — met à jour partiellement un élément
    async update(id, payload) {
      const {data} = await client.patch(`${resource}/${id}`, payload);
      return data;
    },

    // DELETE /resource/{id} — supprime un élément
    async remove(id) {
      const {data} = await client.delete(`${resource}/${id}`);
      return data;
    },
  };
}

module.exports = {makeResourceClient};
