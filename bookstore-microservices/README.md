# Bookstore — Architecture Microservices & Conteneurisation (Exercice 2)

Évolution de l'application **BookStore** (1 microservice LoopBack + front Express + MongoDB)
vers une **véritable architecture microservices** conteneurisée avec Docker, derrière
un **API Gateway** unique.

## Architecture cible

```
Navigateur ──HTTP──> bookstore-web-app (Express/EJS, :8082)
                          │  consomme l'API UNIQUEMENT via le gateway
                          ▼
                     api-gateway (fast-gateway, :9001)
            ┌─────────────────┼──────────────────┐
            ▼                 ▼                  ▼
   inventory-service    order-service     payment-service     (LoopBack 4)
       (:3000)             (:3001)           (:3002)
            └─────────────────┴──────────────────┘
                          ▼
                       MongoDB (:27017)
              collections : books · orders · payments
```

| Composant | Dossier | Techno | Port | Rôle |
|---|---|---|---|---|
| Front-end | [`bookstore/`](bookstore/) | Express + EJS | **8082** | Interface web (livres, commandes, paiements) |
| API Gateway | [`gateway/`](gateway/) | fast-gateway | **9001** | Point d'entrée unique du front |
| Inventory Service | [`inventory-service/`](inventory-service/) | LoopBack 4 | **3000** | Catalogue des livres (ressource `Book`) |
| Order Service | [`order-service/`](order-service/) | LoopBack 4 | **3001** | Commandes (ressource `Order`) |
| Payment Service | [`payment-service/`](payment-service/) | LoopBack 4 | **3002** | Paiements (ressource `Payment`) |
| Base de données | (image) | MongoDB 7 | **27017** | Collections `books`, `orders`, `payments` |

Le front **ne parle jamais directement** aux microservices : toutes les requêtes
transitent par le gateway (`API_URL=http://gateway:9001`).

## Routage du gateway

| Requête entrante (front → gateway) | Microservice cible |
|---|---|
| `/inventory`, `/inventory/{id}` | `inventory-service:3000/books`, `/books/{id}` |
| `/orders`, `/orders/{id}` | `order-service:3001/orders`, `/orders/{id}` |
| `/payments`, `/payments/{id}` | `payment-service:3002/payments`, `/payments/{id}` |
| `/gateway/health` | réponse locale (healthcheck) |

> Le gateway utilise `prefixRewrite` : le préfixe (`/inventory`) est réécrit en
> nom de ressource LoopBack (`/books`) avant d'atteindre le service.

---

## Démarrage avec Docker (recommandé)

Pré-requis : Docker + Docker Compose.

```bash
cd bookstore-microservices
cp .env.example .env          # optionnel (valeurs par défaut fournies)
docker compose up --build
```

Une fois les conteneurs démarrés :

- **Front (web-app)** : <http://localhost:8082>
- **Gateway** (point d'entrée API) : <http://localhost:9001>
- **Swagger Inventory** : <http://localhost:3000/explorer>
- **Swagger Order** : <http://localhost:3001/explorer>
- **Swagger Payment** : <http://localhost:3002/explorer>

Arrêt : `docker compose down` (ajouter `-v` pour supprimer le volume MongoDB).

> Les modèles LoopBack créent automatiquement leur collection à la première
> écriture. Pour forcer la création/mise à jour des schémas, on peut lancer
> `npm run migrate` dans chaque service.

---

## Démarrage manuel (sans Docker)

Nécessite un MongoDB accessible sur `localhost:27017`.

```bash
# 1. Les trois microservices LoopBack (chacun dans un terminal)
cd inventory-service && npm install && MONGO_HOST=localhost npm start   # :3000
cd order-service     && npm install && MONGO_HOST=localhost npm start   # :3001
cd payment-service   && npm install && MONGO_HOST=localhost npm start   # :3002

# 2. Le gateway (cibles en localhost)
cd gateway && npm install \
  && INVENTORY_TARGET=http://localhost:3000 \
     ORDER_TARGET=http://localhost:3001 \
     PAYMENT_TARGET=http://localhost:3002 npm start                     # :9001

# 3. Le front (consomme l'API via le gateway)
cd bookstore && npm install \
  && API_URL=http://localhost:9001 npm start                           # :8082
```

---

## Les microservices LoopBack 4

Chaque service suit la même structure (modèle + datasource + repository + controller),
avec ses endpoints CRUD exposés via Swagger (`/explorer`).

| Service | Modèle | Champs | Collection |
|---|---|---|---|
| inventory-service | `Book` | title, author, description, price, year, **stock** | `books` |
| order-service | `Order` | customerName, orderDate, totalAmount, status | `orders` |
| payment-service | `Payment` | orderId, amount, paymentDate, paymentMethod, status | `payments` |

Endpoints CRUD générés (ex. pour `/orders`) :
`POST /orders`, `GET /orders`, `GET /orders/count`, `GET /orders/{id}`,
`PATCH /orders/{id}`, `PUT /orders/{id}`, `DELETE /orders/{id}`.

---

## Front-end (bookstore-web-app)

| Section | Routes front | Vues |
|---|---|---|
| Livres | `/books`, `/books/new`, `/books/:id`, `/books/:id/edit` | `views/books/*.ejs` |
| Commandes | `/orders`, `/orders/new`, `/orders/:id`, `/orders/:id/edit` | `views/orders/*.ejs` |
| Paiements | `/payments`, `/payments/new`, `/payments/:id`, `/payments/:id/edit` | `views/payments/*.ejs` |

Chaque section propose **liste, création, modification et suppression**. Les verbes
`PATCH`/`DELETE` sont émis depuis les formulaires HTML via `method-override`. Les appels
HTTP partent vers le gateway (`services/apiClient.js` + `inventoryApi`/`orderApi`/`paymentApi`).

---

## Correspondance avec l'énoncé

| Partie de l'énoncé | Où ? |
|---|---|
| Partie 1 — 3 microservices LoopBack (Inventory, Order, Payment) | `inventory-service/`, `order-service/`, `payment-service/` |
| Partie 2 — évolution du front (commandes + paiements) | `bookstore/routes/{orders,payments}.js` + `views/{orders,payments}/` |
| Partie 3 — API Gateway (`/inventory`, `/orders`, `/payments`) | `gateway/server.js` |
| Partie 4 — Dockerfile par service | `*/Dockerfile` |
| Partie 5 — orchestration `docker compose up` | `docker-compose.yml` |
| Bonus — `.env`, réseau dédié, volume Mongo, healthchecks, README | `.env(.example)`, `bookstore-network`, `mongo-data`, ce fichier |

### Simplification appliquée

Une seule instance MongoDB est partagée par les trois microservices, mais **chaque
service possède sa propre collection** (`books`, `orders`, `payments`), définie dans
les `settings.mongodb.collection` de chaque modèle.
