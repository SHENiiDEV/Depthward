#!/usr/bin/env bash
# Update depth-ward.com to the latest commit of the deployed branch. Run on the server as the deploy user:
#   cd /var/www/depthward && ./deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "→ Maintenance mode"
php artisan down --retry=15 || true

echo "→ Code"
git pull --ff-only

echo "→ PHP dependencies"
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction

echo "→ Front end"
npm ci --no-audit --no-fund
npm run build

echo "→ Database"
php artisan migrate --force

echo "→ Caches"
php artisan optimize:clear
php artisan optimize

echo "→ Restart the queue worker so it picks up the new code"
php artisan queue:restart

php artisan up
echo "✓ Deployed $(git rev-parse --short HEAD)"
