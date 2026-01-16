FROM node:20-alpine
WORKDIR /app
COPY package.json .
RUN npm install --production --silent
COPY worker.js .
CMD ["node", "worker.js"]
