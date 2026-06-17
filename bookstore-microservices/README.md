# Bookstore Microservices — Front Express + Gateway + API LoopBack 4

Évolution de l'exercice **« Intégration d'un Front-End Express avec un
Microservice LoopBack »** vers une **véritable architecture microservices
conteneurisée avec Docker** et un **API Gateway**.

Le projet reprend les habitudes de [`bookstore-express`](../bookstore-express) (LoopBack 4 + Express/EJS)
et y ajoute le motif **gateway** issu de [`microservices-docker`](../microservices-docker)
(`fast-gateway` + réseau Docker bridge dédié).

```
bookstore-microservices/
├── book-api/        # Microservice LoopBack 4 (ressource Book, route /books, MongoDB)
├── gateway/         # API Gateway fast-gateway (point d'entrée unique de l'API)
├── bookstore/       # Front-end Express + EJS qui consomme l'API via le gateway
└── docker-compose.yml  # Mongo + API + Gateway + Front sur un réseau bridge
```

## Architecture

```
Navigateur ──HTTP──> bookstore (Express/EJS, :8080)
                          │   consomme l'API via le gateway
                          ▼
                     gateway (fast-gateway, :9001)
                          │   route /api/* vers le microservice
                          ▼
                     book-api (LoopBack 4, :3000) ──> MongoDB (:27017)
```

Différence clé avec `bookstore-express` : le front **ne parle plus directement**
au microservice LoopBack. Toutes les requêtes API transitent par le **gateway**,
seul point d'entrée de la couche API (`API_URL=http://gateway:9001/api`). On peut
ainsi ajouter de l'authentification, du rate-limiting ou d'autres microservices
sans modifier le front.

Tous les conteneurs partagent le réseau bridge `bookstore-network` et se
joignent par leur **nom de service** (`mongo`, `book-api`, `gateway`, `bookstore`).

---

## Démarrage rapide avec Docker (recommandé)

```bash
cd bookstore-microservices
docker compose up --build
```

- Front (interface livres) : <http://localhost:8080>
- API via le gateway : <http://localhost:9001/api/books>
- API + Swagger UI (direct, debug) : <http://localhost:3000/explorer>

---

## Démarrage manuel (sans Docker)

Nécessite un MongoDB accessible sur `localhost:27017`.

```bash
# 1. Microservice LoopBack
cd book-api && npm install && npm start          # http://localhost:3000

# 2. Gateway (route /api -> book-api)
cd gateway && npm install \
  && API_TARGET=http://localhost:3000/ npm start  # http://localhost:9001

# 3. Front Express (consomme l'API via le gateway)
cd bookstore && npm install \
  && API_URL=http://localhost:9001/api npm start   # http://localhost:8080
```

> En l'absence de gateway, le front peut aussi attaquer l'API en direct avec
> `API_URL=http://localhost:3000`.

---

## Les services

### `gateway` (fast-gateway, :9001)

Point d'entrée unique de l'API. Route le préfixe `/api` vers le microservice
LoopBack (le préfixe est retiré avant d'atteindre la cible) :

| Requête entrante | Cible interne |
|---|---|
| `GET /api/books` | `http://book-api:3000/books` |
| `POST /api/books` | `http://book-api:3000/books` |
| `GET /api/books/{id}` | `http://book-api:3000/books/{id}` |
| `GET /gateway/health` | réponse locale du gateway |

### `book-api` (LoopBack 4, :3000)

| Élément | Fichier | Rôle |
|---|---|---|
| Modèle | `src/models/book.model.ts` | Ressource **Book** (title, author, description, year, price) |
| DataSource | `src/datasources/mongo.datasource.ts` | Connexion **MongoDB** |
| Repository | `src/repositories/book.repository.ts` | Opérations CRUD (`DefaultCrudRepository`) |
| Controller | `src/controllers/book.controller.ts` | Route **`/books`** + endpoints CRUD |

Routes CRUD : `POST/GET/PATCH/PUT/DELETE /books`, `GET /books/{id}`, `GET /books/count`.

### `bookstore` (Express + EJS, :8080)

| Élément | Fichier | Rôle |
|---|---|---|
| Service API | `services/bookApi.js` | Appels HTTP vers l'API (axios), via le gateway |
| Router | `routes/books.js` | Routes du front et mapping vers le CRUD |
| Vues | `views/books/*.ejs` | Liste, détail, formulaires d'ajout et de modification |
| Config | `config.js` | URL de l'API (`API_URL`) |

| Route front | Action |
|---|---|
| `GET /books` | Affiche la **liste** des livres |
| `GET /books/new` | **Formulaire d'ajout** |
| `POST /books` | Soumission → `POST /api/books` (gateway → LoopBack) |
| `GET /books/:id` | **Consultation** d'un livre |
| `GET /books/:id/edit` | **Formulaire de modification** |
| `PATCH /books/:id` | Soumission → `PATCH /api/books/:id` |
| `DELETE /books/:id` | **Suppression** → `DELETE /api/books/:id` |

> Les formulaires HTML ne supportant que `GET`/`POST`, les verbes `PATCH` et
> `DELETE` sont émis grâce au middleware **`method-override`** (champ `_method`).

### Bonus implémentés

- Redirection vers la liste après chaque création / modification / suppression.
- Message de confirmation (`Livre créé avec succès !`, etc.).
- Mise à jour automatique de l'affichage (la liste est rechargée depuis l'API).

---

## Correspondance avec l'énoncé

| Travail demandé | Où ? |
|---|---|
| Évolution vers une architecture microservices + Docker | `gateway/` + `docker-compose.yml` (réseau bridge) |
| 1. Consommation de l'API (liste, détail, modification, suppression) | `routes/books.js` + `services/bookApi.js` (via gateway) |
| 2. Interface d'ajout (titre, auteur, autres champs) | `views/books/new.ejs` |
| 3. Soumission du formulaire (POST → création MongoDB) | `routes/books.js` (`POST /`) → gateway → book-api |
| 4. Bonus (redirection, confirmation, rafraîchissement) | redirections `?success=...` |
