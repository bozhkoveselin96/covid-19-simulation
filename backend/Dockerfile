# syntax=docker/dockerfile:1

FROM php:8.6-cli-alpine AS base
WORKDIR /srv/api
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
RUN apk add --no-cache unzip

# Everything needed for tests and static analysis: `composer check`.
FROM base AS dev
RUN apk add --no-cache oniguruma-dev \
    && docker-php-ext-install -j"$(nproc)" mbstring
COPY composer.json composer.lock ./
RUN composer install --no-interaction --no-progress --no-scripts
COPY . .
CMD ["composer", "check"]

FROM base AS vendor
COPY composer.json composer.lock ./
COPY src ./src
RUN composer install --no-dev --no-interaction --no-progress --classmap-authoritative

FROM php:8.6-cli-alpine AS prod
WORKDIR /srv/api
COPY --from=vendor /srv/api/vendor ./vendor
COPY public ./public
COPY src ./src
USER www-data
# The built-in server is enough for this app; workers let it answer requests in parallel.
ENV PHP_CLI_SERVER_WORKERS=4
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8000/api/health || exit 1
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public", "public/index.php"]
