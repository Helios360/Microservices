# Image de base Node.js
FROM node:20-alpine

# Répertoire de travail dans le container
WORKDIR /app

# Copie des manifestes (package-lock.json copié s'il existe)
COPY package*.json ./

# Installation des dépendances
RUN npm install

# Copie du reste du code source
COPY . .

# Port exposé par le service payment
EXPOSE 8082

# Démarrage du service
CMD ["node", "server.js"]
