FROM node:26.15.1-alpine3.24 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG APP_VERSION=dev
RUN VITE_APP_VERSION="$APP_VERSION" npm run build

FROM nginxinc/nginx-unprivileged:1.30.6-alpine3.24
# Adresa backendului; Nginx o citește la pornire, deci aceeași imagine merge oriunde.
ENV BACKEND_URL=http://backend:8080
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
USER 101
EXPOSE 8080
