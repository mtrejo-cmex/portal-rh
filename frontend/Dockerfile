FROM node:20.18.0-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm install --no-audit --no-fund && \
    npm install --no-save @rolldown/binding-linux-x64-gnu

COPY . .
RUN npm run build

# Contenedor ligero que sincroniza el volumen compartido con el último build
FROM alpine:3.20
WORKDIR /dist
COPY --from=build /app/dist /dist_build
CMD ["sh", "-c", "find /dist -mindepth 1 -delete && cp -a /dist_build/. /dist/ && exec tail -f /dev/null"]