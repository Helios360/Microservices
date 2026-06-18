// API Gateway du bookstore (fast-gateway).
// Point d'entrée UNIQUE de la couche API : le front Express ne parle jamais
// directement aux microservices, il passe toujours par le gateway. Celui-ci
// route chaque préfixe vers le bon microservice LoopBack du réseau Docker.
//
//   bookstore (front, :8082)
//        │
//        ▼
//   gateway (:9001)
//        ├─ /inventory/* ─> inventory-service:3000/books/*     (catalogue livres)
//        ├─ /orders/*    ─> order-service:3001/orders/*        (commandes)
//        └─ /payments/*  ─> payment-service:3002/payments/*    (paiements)
//                                       │
//                                       ▼
//                                    MongoDB
//
// fast-gateway réécrit le début de l'URL grâce à `prefixRewrite` :
//   req.url.replace(prefix, prefixRewrite)
// La cible (`target`) est donc l'ORIGINE du service (sans chemin), et c'est
// le `prefixRewrite` qui injecte le nom de la ressource exposée par LoopBack.
//   GET /inventory       -> inventory-service:3000/books
//   GET /inventory/{id}  -> inventory-service:3000/books/{id}
//   GET /orders/{id}     -> order-service:3001/orders/{id}
//   GET /payments/{id}   -> payment-service:3002/payments/{id}
const gateway = require("fast-gateway");

const port = process.env.PORT || 9001;

const server = gateway({
  routes: [
    {
      // Catalogue des livres (Service Inventory). Le front parle de
      // "/inventory" ; le service LoopBack expose la ressource "/books".
      prefix: "/inventory",
      prefixRewrite: "/books",
      target: process.env.INVENTORY_TARGET || "http://inventory-service:3000",
      hooks: {}
    },
    {
      // Commandes (Service Order) — ressource LoopBack "/orders".
      prefix: "/orders",
      prefixRewrite: "/orders",
      target: process.env.ORDER_TARGET || "http://order-service:3001",
      hooks: {}
    },
    {
      // Paiements (Service Payment) — ressource LoopBack "/payments".
      prefix: "/payments",
      prefixRewrite: "/payments",
      target: process.env.PAYMENT_TARGET || "http://payment-service:3002",
      hooks: {}
    }
  ]
});

// Route de santé du gateway lui-même (pratique pour le healthcheck Docker).
server.get("/gateway/health", (req, res) => {
  res.send("Gateway OK");
});

server.start(port).then(() => {
  console.log("Gateway is running on port " + port);
});
