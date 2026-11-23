FROM php:8.2-cli-alpine

# Install ekstensi MySQL PDO yang dibutuhkan backend Toko Rejeki Moro
RUN docker-php-ext-install pdo pdo_mysql

WORKDIR /app

# Salin source code backend ke dalam container
COPY . /app

# Jalankan server PHP built-in pada port dinamis $PORT dari Railway
CMD ["sh", "-c", "php -S 0.0.0.0:${PORT} index.php"]
