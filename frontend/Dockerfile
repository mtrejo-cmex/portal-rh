# Etapa 1: Construcción
FROM node:20.18.0-alpine3.20 AS build

WORKDIR /app

# Copiar solo los manifiestos de dependencias
COPY package.json package-lock.json ./

# Instalación
RUN npm ci

# Copiar el código fuente (asegúrate de tener un .dockerignore)
COPY . .

# Compilar para producción
RUN npm run build

# Etapa 2: Servidor Web sin privilegios (corre como usuario no-root en puerto 8080)
FROM nginxinc/nginx-unprivileged:1.27-alpine

# Copiar los archivos compilados asignando el dueño correcto
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Copiar configuración personalizada de Nginx
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Puerto no privilegiado
EXPOSE 8080

# Verificación de salud del contenedor
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/portal-rh/ || exit 1

CMD ["nginx", "-g", "daemon off;"]