FROM dunglas/frankenphp:1-php8.4

RUN install-php-extensions pdo_mysql gd exif intl zip bcmath opcache \
 && { \
      echo 'opcache.enable=1'; \
      echo 'opcache.memory_consumption=256'; \
      echo 'opcache.interned_strings_buffer=16'; \
      echo 'opcache.max_accelerated_files=20000'; \
      echo 'opcache.validate_timestamps=0'; \
      echo 'opcache.revalidate_freq=0'; \
      echo 'opcache.save_comments=1'; \
      echo 'realpath_cache_size=4096K'; \
      echo 'realpath_cache_ttl=600'; \
    } > "$PHP_INI_DIR/conf.d/99-opcache.ini"
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . .

RUN mkdir -p storage/framework/cache/data storage/framework/sessions \
    storage/framework/views storage/logs storage/app/private bootstrap/cache \
 && composer install --no-dev --optimize-autoloader --no-interaction

CMD ["sh", "-c", "php artisan config:cache && php artisan route:cache && frankenphp php-server --listen :${PORT:-8080} --root public"]