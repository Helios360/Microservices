# Image du microservice LoopBack 4 — Service Payment
FROM node:20-slim

WORKDIR /home/node/app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

ENV HOST=0.0.0.0 PORT=3002
EXPOSE 3002

CMD ["node", "."]
