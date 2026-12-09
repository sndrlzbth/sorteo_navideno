FROM php:8.4-cli-alpine
WORKDIR /app

RUN apk add --no-cache sqlite sqlite-dev libzip-dev nodejs npm \
    && docker-php-ext-install pdo pdo_sqlite bcmath zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-interaction --prefer-dist --optimize-autoloader

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build \
    && npm prune --omit=dev \
    && composer dump-autoload --optimize

RUN mkdir -p database/sqlite storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && touch database/sqlite/database.sqlite \
    && chmod -R 775 storage bootstrap/cache database

COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8080
ENTRYPOINT ["entrypoint.sh"]
