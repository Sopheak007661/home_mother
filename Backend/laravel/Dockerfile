FROM dunglas/frankenphp:1-php8.4

RUN install-php-extensions pdo_mysql gd exif intl zip bcmath opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . .

RUN mkdir -p storage/framework/cache/data storage/framework/sessions \
    storage/framework/views storage/logs storage/app/private bootstrap/cache \
 && composer install --no-dev --optimize-autoloader --no-interaction

CMD ["sh", "-c", "php artisan config:cache && php artisan route:cache && frankenphp php-server --listen :${PORT:-8080} --root public"]