// Service de consommation de l'API LoopBack 4.
// Centralise tous les appels HTTP vers la route /books du microservice.
const axios = require('axios');
const config = require('../config');

// Client axios pré-configuré avec l'URL de base de l'API
const client = axios.create({
  baseURL: config.apiUrl,
  timeout: 5000,
  headers: {'Content-Type': 'application/json'},
});

module.exports = {
  // GET /books — récupère la liste de tous les livres
  async list() {
    const {data} = await client.get('/books');
    return data;
  },

  // GET /books/{id} — récupère un livre par son identifiant
  async getById(id) {
    const {data} = await client.get(`/books/${id}`);
    return data;
  },

  // POST /books — crée un nouveau livre
  async create(book) {
    const {data} = await client.post('/books', book);
    return data;
  },

  // PATCH /books/{id} — met à jour partiellement un livre
  async update(id, book) {
    const {data} = await client.patch(`/books/${id}`, book);
    return data;
  },

  // DELETE /books/{id} — supprime un livre
  async remove(id) {
    const {data} = await client.delete(`/books/${id}`);
    return data;
  },
};
