# Image de l'API Gateway (fast-gateway)
FROM node:20-slim

WORKDIR /home/node/app

COPY package*.json ./
RUN npm install

COPY . .

ENV PORT=9001
EXPOSE 9001

CMD ["npm", "start"]
