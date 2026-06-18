// Configuration centrale du front-end.
// En architecture microservices, le front ne parle JAMAIS directement aux
// microservices : il passe toujours par l'API Gateway, seul point d'entrée.
// L'URL de base pointe donc vers le gateway (et non vers un service précis).
//
//   - En local  : http://localhost:9001 (gateway démarré sur la machine)
//   - En Docker : http://gateway:9001    (nom de service sur le réseau)
//
// Le gateway route ensuite par préfixe :
//   /inventory/* -> inventory-service   /orders/* -> order-service
//   /payments/*  -> payment-service
module.exports = {
  gatewayUrl: process.env.API_URL || 'http://localhost:9001',
};
