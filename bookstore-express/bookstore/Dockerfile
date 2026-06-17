# Image du front-end Express + EJS
FROM node:20-slim

WORKDIR /home/node/app

COPY package*.json ./
RUN npm install

COPY . .

ENV PORT=8080
EXPOSE 8080

CMD ["npm", "start"]
