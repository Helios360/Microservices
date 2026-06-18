# Image du microservice LoopBack 4
FROM node:20-slim

WORKDIR /home/node/app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000

CMD ["node", "."]
