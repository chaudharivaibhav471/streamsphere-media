FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
COPY media ./media
EXPOSE 4030
CMD ["node","src/server.js"]
