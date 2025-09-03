FROM node:18
WORKDIR /app
COPY package.json .
COPY training-call/package.json training-call/
RUN npm install
RUN npm install --prefix training-call
COPY . .
EXPOSE 8080
CMD ["node", "server.js"]
