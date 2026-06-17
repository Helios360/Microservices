// Configuration centrale du front-end.
// L'URL de base de l'API peut être surchargée par une variable
// d'environnement. En architecture microservices (Docker), le front ne
// parle pas directement au book-api : il passe par le gateway, d'où
// API_URL=http://gateway:9001/api.
module.exports = {
  // Adresse de l'API exposant la route /books.
  // - En local sans gateway : http://localhost:3000 (book-api en direct)
  // - Via le gateway        : http://gateway:9001/api (cf. docker-compose)
  apiUrl: process.env.API_URL || 'http://localhost:3000',
};
