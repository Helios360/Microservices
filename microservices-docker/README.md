# Microservices Node.js — Gateway / Order / Payment

Démonstration d'une architecture microservices simple en Node.js, dockerisée et orchestrée avec Docker Compose. Un **API Gateway** (`fast-gateway`) route les requêtes vers deux services métier (`order` et `payment`) en les joignant par leur **nom de container** via le DNS interne de Docker.

## Architecture

```
                         http://localhost:9001
                                  │
                          ┌───────▼────────┐
                          │    gateway     │  :9001
                          │ (fast-gateway) │
                          └───┬────────┬───┘
              /api/order      │        │      /api/payment
                       ┌──────▼──┐  ┌──▼───────┐
                       │  order  │  │ payment  │
                       │  :8081  │  │  :8082   │
                       └─────────┘  └──────────┘

         Réseau Docker : microservices-network (bridge)
```

| Service | Port | Framework      | Rôle                              |
|---------|------|----------------|-----------------------------------|
| gateway | 9001 | fast-gateway   | Point d'entrée unique / routage   |
| order   | 8081 | express        | Liste des commandes               |
| payment | 8082 | express        | Liste des paiements               |

Le gateway retire le préfixe avant de relayer la requête :
`/api/order/order-list` → `http://order:8081/order-list`.

## Structure du projet

```
dev_micro_nodejs/
├── docker-compose.yml
├── gateway/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   └── .dockerignore
├── order/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   └── .dockerignore
└── payment/
    ├── Dockerfile
    ├── package.json
    ├── server.js
    └── .dockerignore
```

## Prérequis

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/) (inclus dans Docker Desktop / `docker compose`)

## Démarrage rapide (recommandé)

```bash
# Construire les images et lancer les 3 services
docker-compose up -d --build

# Vérifier l'état
docker-compose ps

# Arrêter et supprimer containers + réseau
docker-compose down
```

Une fois lancé, les endpoints suivants répondent :

- http://localhost:9001/api/order/order-list
- http://localhost:9001/api/payment/payment-list

## Endpoints de l'API

### `GET /api/order/order-list`

```json
{
  "data": {
    "item": [
      { "id": 1, "name": "order-1" },
      { "id": 2, "name": "order-2" }
    ]
  }
}
```

### `GET /api/payment/payment-list`

```json
{
  "data": {
    "item": [
      { "id": 1, "name": "Payment-1" },
      { "id": 2, "name": "Payment-2" }
    ]
  }
}
```

### Autres routes

| Route                          | Description                  |
|--------------------------------|------------------------------|
| `GET /mytesting`               | Test du gateway              |
| `GET http://localhost:8081/`   | Health-check order (debug)   |
| `GET http://localhost:8082/`   | Health-check payment (debug) |

## Lancement manuel (sans Compose)

```bash
# 1. Créer le réseau
docker network create microservices-network

# 2. Construire les images
docker build -t gateway ./gateway
docker build -t order   ./order
docker build -t payment ./payment

# 3. Lancer les containers (tous sur le même réseau)
docker run -d --name order   --network microservices-network -p 8081:8081 order
docker run -d --name payment --network microservices-network -p 8082:8082 payment
docker run -d --name gateway --network microservices-network -p 9001:9001 gateway
```

## Tester la communication entre containers

```bash
docker exec -it gateway sh

# L'image node:alpine n'inclut pas "ping" par défaut.
# Option A — installer ping :
apk add --no-cache iputils && ping order && ping payment

# Option B — tester directement le service HTTP (valide DNS + service) :
wget -qO- http://order:8081/order-list
wget -qO- http://payment:8082/payment-list
```

## Tester l'API

Avec `curl` :

```bash
curl http://localhost:9001/api/order/order-list
curl http://localhost:9001/api/payment/payment-list
```

Ou dans **Postman** :

- `GET http://localhost:9001/api/order/order-list`
- `GET http://localhost:9001/api/payment/payment-list`

## Nettoyage

```bash
# Avec Compose
docker-compose down

# En manuel
docker stop gateway order payment
docker rm   gateway order payment
docker rmi  gateway order payment
docker network rm microservices-network
```

## Notes techniques

- **DNS interne Docker** : à l'intérieur d'un container, `localhost` désigne le container lui-même. Pour joindre un autre service, on utilise son **nom de container** (`order`, `payment`), résolu automatiquement par le DNS de Docker — à condition que les containers partagent un réseau **bridge personnalisé** (le réseau `bridge` par défaut ne fournit pas cette résolution).
- **`package.json`** : chaque service en a un, car le `Dockerfile` exécute `npm install`.
- **`.dockerignore`** : exclut `node_modules` du contexte de build pour des images plus légères et reproductibles.
