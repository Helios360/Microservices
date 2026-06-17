// Configuration centrale du front-end.
// L'URL de base du microservice LoopBack peut être surchargée par une
// variable d'environnement (pratique en Docker : API_URL=http://book-api:3000).
module.exports = {
  // Adresse de l'API LoopBack 4 exposant la route /books
  apiUrl: process.env.API_URL || 'http://localhost:3000',
};
