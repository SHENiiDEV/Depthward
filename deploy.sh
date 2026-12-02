#!/usr/bin/env bash
# Update depth-ward.com to the latest commit of the deployed branch. Run on the server as root:
#   cd /var/www/depth-ward.com && ./deploy.sh
# Code stays owned by root; only storage (with the SQLite file) and bootstrap/cache belong to www-data,
# and every artisan command runs as www-data so caches, logs and the database keep that owner.
set -euo pipefail
cd "$(dirname "$0")"
web() { sudo -u www-data "$@"; }

echo "→ Maintenance mode"
web php artisan down --retry=15 || true

echo "→ Code"
git pull --ff-only

echo "→ PHP dependencies"
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction

echo "→ Front end"
npm ci --no-audit --no-fund
npm run build

echo "→ Permissions"
chown -R www-data:www-data storage bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache

echo "→ Database"
web php artisan migrate --force

echo "→ Caches"
web php artisan optimize:clear
web php artisan optimize

echo "→ Restart the queue worker so it picks up the new code"
web php artisan queue:restart

web php artisan up
echo "✓ Deployed $(git rev-parse --short HEAD)"
