# Bookstore — Front-End Express + Microservice LoopBack 4

Réalisation de l'exercice **« Intégration d'un Front-End Express avec un
Microservice LoopBack »**.

Le projet connecte une application front-end **Express + EJS** (`bookstore`) à un
microservice **LoopBack 4 + MongoDB** (`book-api`) exposant la ressource **Book**,
afin d'assurer la gestion complète des livres (CRUD).

```
bookstore-loopback/
├── book-api/        # Microservice LoopBack 4 (ressource Book, route /books, MongoDB)
├── bookstore/       # Front-end Express + EJS qui consomme l'API LoopBack
└── docker-compose.yml  # Mongo + API + Front en une commande
```

## Architecture

```
Navigateur ──HTTP──> bookstore (Express/EJS, :8080) ──REST──> book-api (LoopBack 4, :3000) ──> MongoDB (:27017)
```

Le front ne parle jamais directement à MongoDB : **toutes** les opérations
passent par les routes REST exposées par le microservice LoopBack
(`GET/POST/PUT/PATCH/DELETE /books`).

---

## Démarrage rapide avec Docker (recommandé)

```bash
cd bookstore-loopback
docker compose up --build
```

- Front (interface livres) : <http://localhost:8080>
- API + Swagger UI : <http://localhost:3000/explorer>

---

## Démarrage manuel (sans Docker)

Nécessite un MongoDB accessible sur `localhost:27017`.

**1. Le microservice LoopBack**

```bash
cd book-api
npm install
npm start          # API sur http://localhost:3000  (Swagger : /explorer)
```

Variables d'environnement supportées : `MONGO_HOST`, `MONGO_PORT`, `MONGO_DB`,
`MONGO_USER`, `MONGO_PASSWORD`, ou directement `MONGO_URL`.

**2. Le front-end Express**

```bash
cd bookstore
npm install
API_URL=http://localhost:3000 npm start   # Front sur http://localhost:8080
```

---

## Le microservice `book-api` (LoopBack 4)

Structure standard générée par `lb4` :

| Élément | Fichier | Rôle |
|---|---|---|
| Modèle | `src/models/book.model.ts` | Ressource **Book** (title, author, description, year, price) |
| DataSource | `src/datasources/mongo.datasource.ts` | Connexion **MongoDB** |
| Repository | `src/repositories/book.repository.ts` | Opérations CRUD (`DefaultCrudRepository`) |
| Controller | `src/controllers/book.controller.ts` | Route **`/books`** + endpoints CRUD |

### Routes exposées

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/books` | Créer un livre |
| `GET` | `/books` | Lister les livres |
| `GET` | `/books/{id}` | Consulter un livre |
| `PATCH` | `/books/{id}` | Modifier partiellement un livre |
| `PUT` | `/books/{id}` | Remplacer un livre |
| `DELETE` | `/books/{id}` | Supprimer un livre |
| `GET` | `/books/count` | Compter les livres |

---

## Le front-end `bookstore` (Express + EJS)

| Élément | Fichier | Rôle |
|---|---|---|
| Service API | `services/bookApi.js` | Appels HTTP vers l'API LoopBack (axios) |
| Router | `routes/books.js` | Routes du front et mapping vers le CRUD |
| Vues | `views/books/*.ejs` | Liste, détail, formulaires d'ajout et de modification |
| Config | `config.js` | URL de l'API (`API_URL`) |

### Pages

| Route front | Action |
|---|---|
| `GET /books` | Affiche la **liste** des livres |
| `GET /books/new` | **Formulaire d'ajout** |
| `POST /books` | Soumission du formulaire → `POST /books` sur l'API |
| `GET /books/:id` | **Consultation** d'un livre |
| `GET /books/:id/edit` | **Formulaire de modification** |
| `PATCH /books/:id` | Soumission → `PATCH /books/:id` sur l'API |
| `DELETE /books/:id` | **Suppression** → `DELETE /books/:id` sur l'API |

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
| 1. Consommation de l'API (liste, détail, modification, suppression) | `routes/books.js` + `services/bookApi.js` |
| 2. Interface d'ajout (titre, auteur, autres champs) | `views/books/new.ejs` |
| 3. Soumission du formulaire (POST → création MongoDB) | `routes/books.js` (`POST /`) |
| 4. Bonus (redirection, confirmation, rafraîchissement) | redirections `?success=...` |

## Validation effectuée

Le cycle CRUD complet a été testé de bout en bout contre une **vraie base
MongoDB**, ainsi que l'intégration **Front Express ↔ API LoopBack** (soumission
du formulaire d'ajout puis vérification de l'affichage dans la liste).
