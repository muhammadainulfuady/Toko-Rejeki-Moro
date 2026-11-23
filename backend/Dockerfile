FROM php:8.2-cli-alpine

# Install ekstensi MySQL PDO yang dibutuhkan backend Toko Rejeki Moro
RUN docker-php-ext-install pdo pdo_mysql

WORKDIR /app

# Salin source code backend ke dalam container
COPY . /app

# Port default jika dijalankan lokal, Railway akan meng-override dengan $PORT
ENV PORT=8000
EXPOSE 8000

# Jalankan server PHP built-in yang membaca file index.php dan melayani static uploads
CMD ["sh", "-c", "php -S 0.0.0.0:${PORT:-8000} index.php"]
