FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY node_modules ./node_modules
COPY src ./src
COPY tsconfig.json ./
COPY nest-cli.json ./
RUN npm run build                 
EXPOSE 3003
CMD ["node", "dist/main"]