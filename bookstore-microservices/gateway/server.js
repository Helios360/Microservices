// API Gateway du bookstore (fast-gateway).
// Point d'entrée unique de la couche API : le front Express ne parle plus
// directement au microservice LoopBack, il passe par le gateway. Celui-ci
// route ensuite vers le bon microservice du réseau Docker interne.
//
//   bookstore (front) ──> gateway:9001/api/* ──> book-api:3000/* ──> MongoDB
//
// Cette indirection est le cœur de l'architecture microservices : on pourrait
// ajouter de l'authentification, du rate-limiting ou d'autres services
// (ex: /api/orders) sans toucher au front.
const gateway = require("fast-gateway");

const port = process.env.PORT || 9001;

const server = gateway({
  routes: [
    {
      // Expose l'API LoopBack derrière /api (le préfixe est retiré avant
      // d'atteindre la cible) :
      //   /api/books        -> http://book-api:3000/books
      //   /api/books/{id}   -> http://book-api:3000/books/{id}
      prefix: "/api",
      target: process.env.API_TARGET || "http://book-api:3000/",
      hooks: {}
    }
  ]
});

// Route de santé du gateway lui-même (pratique pour vérifier qu'il répond).
server.get("/gateway/health", (req, res) => {
  res.send("Gateway OK");
});

server.start(port).then(() => {
  console.log("Gateway is running on port " + port);
});
