# Деплой Depthward на VPS

Домен: **depth-ward.com**. На сервере уже есть PHP 8.4-FPM, nginx и certbot.

Как всё устроено на сервере:

```
браузер ──HTTPS──> nginx ──> php8.4-fpm ──> Laravel (/var/www/depth-ward.com)
                                   │
                                   ├─ SQLite: storage/database.sqlite
                                   └─ очередь писем (таблица jobs)
                                            ▲
             systemd: depthward-queue ──────┘  отправляет письма через mail.privateemail.com:465
```

Все письма (приветствие, сброс пароля, чеки) уходят **через очередь**. Без запущенного `depthward-queue` они не отправятся, поэтому шаг 8 обязателен.

Команды ниже рассчитаны на Ubuntu/Debian. Сайт лежит в `/var/www/depth-ward.com`, команды выполняются от `root`.

---

## 1. DNS

В Namecheap → Domain List → depth-ward.com → **Advanced DNS**:

| Тип | Host | Значение |
| --- | --- | --- |
| A | `@` | IP вашего VPS |
| A | `www` | IP вашего VPS |

Для почты Private Email (если ящик куплен в Namecheap, большинство записей ставятся кнопкой в панели почты):

| Тип | Host | Значение |
| --- | --- | --- |
| MX | `@` | `mx1.privateemail.com` (приоритет 10) и `mx2.privateemail.com` (приоритет 10) |
| TXT | `@` | `v=spf1 include:spf.privateemail.com ~all` |
| TXT | `default._domainkey` | DKIM-ключ из панели Private Email → *Domain* → *DKIM* |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:info@depth-ward.com` |

Без SPF и DKIM письма о регистрации будут попадать в спам.

## 2. Пакеты

```bash
sudo apt update
```
```bash
sudo apt install -y git unzip sqlite3 php8.4-cli php8.4-fpm php8.4-sqlite3 php8.4-gd php8.4-mbstring php8.4-xml php8.4-curl php8.4-zip php8.4-bcmath php8.4-intl
```

Composer (если ещё нет):
```bash
curl -sS https://getcomposer.org/installer | php && sudo mv composer.phar /usr/local/bin/composer
```

Node.js 22 нужен только для сборки фронтенда:
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
```

Проверка: в выводе должны быть `pdo_sqlite`, `gd`, `mbstring`, `intl`.
```bash
php -m | grep -E 'pdo_sqlite|gd|mbstring|intl|bcmath|curl|zip'
```

## 3. Код

Репозиторий публичный, клонируем по HTTPS. Все команды дальше выполняются от `root` (или через `sudo -i`).

Сейчас вся работа лежит в ветке `claude/magical-volta-018zij`. Удобнее сначала влить её в `main` и деплоить `main`. Если хотите выкатить ветку как есть, подставьте её имя вместо `main`.

```bash
git clone --branch main https://github.com/SHENiiDEV/Depthward.git /var/www/depth-ward.com
```
```bash
cd /var/www/depth-ward.com
```

**Кто чем владеет.** Код принадлежит `root`, поэтому PHP не может его изменить, даже если в приложении найдётся уязвимость. Писать `www-data` (под ним работают PHP-FPM и очередь) может только туда, где это нужно: `storage` (там же лежит файл базы SQLite) и `bootstrap/cache`. Команды `artisan` запускаем от `www-data`, чтобы кэш, логи и база всегда оставались его файлами.

## 4. .env

```bash
cp .env.production.example .env
```
```bash
chown root:www-data .env && chmod 640 .env
```

Откройте `.env` (`nano .env`) и заполните строки с пометкой `FILL IN`:

- `MAIL_PASSWORD`: пароль ящика `info@depth-ward.com`;
- `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_REG_NUMBER`: реквизиты компании, они видны в футере, юридических документах и чеках;
- `PAYMENT_CALLBACK_SECRET`: случайная строка из команды ниже.

```bash
openssl rand -hex 32
```

`APP_KEY` сгенерируется на шаге 5. Если пароль почты содержит `#`, пробелы или кавычки, возьмите его в двойные кавычки: `MAIL_PASSWORD="..."`.

## 5. Установка

Зависимости и сборка от `root`:

```bash
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
```
```bash
npm ci --no-audit --no-fund && npm run build
```

Права для `www-data` и пустая база:

```bash
touch storage/database.sqlite
```
```bash
chown -R www-data:www-data storage bootstrap/cache && chmod -R ug+rwX storage bootstrap/cache
```

`.env` записывает только `root`, поэтому ключ генерируем от `root`, а дальше работаем от `www-data`:

```bash
php artisan key:generate --force
```
```bash
sudo -u www-data php artisan migrate --force
```
```bash
sudo -u www-data php artisan optimize
```

## 6. nginx

Создайте `/etc/nginx/sites-available/depth-ward.com`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name depth-ward.com www.depth-ward.com;

    root /var/www/depth-ward.com/public;
    index index.php;
    charset utf-8;
    client_max_body_size 8m;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Cross-Origin-Opener-Policy "same-origin" always;

    # www → основной домен
    if ($host = www.depth-ward.com) { return 301 https://depth-ward.com$request_uri; }

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    # Собранные Vite-файлы имеют хэш в имени: кэш на год.
    location /build/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # Арт, кадры шапки, трейлер, шрифты и иконки.
    location ~* ^/(?:art|fonts)/|\.(?:ico|png|svg|webp|jpg|mp4|webm|woff2|webmanifest)$ {
        expires 30d;
        add_header Cache-Control "public";
        try_files $uri =404;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.4-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ /\.(?!well-known).* { deny all; }

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml application/manifest+json;
}
```

```bash
ln -s /etc/nginx/sites-available/depth-ward.com /etc/nginx/sites-enabled/
```
```bash
nginx -t && systemctl reload nginx
```

## 7. HTTPS

```bash
certbot --nginx -d depth-ward.com -d www.depth-ward.com --redirect
```

Certbot сам добавит блок на 443 и редирект с http. После этого сайт должен открываться по `https://depth-ward.com`. Cookie сессии работают только по HTTPS (`SESSION_SECURE_COOKIE=true`), поэтому по http войти не получится, и это нормально.

## 8. Очередь писем (обязательно)

Создайте `/etc/systemd/system/depthward-queue.service`:

```ini
[Unit]
Description=Depthward queue worker (mail)
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/depth-ward.com
ExecStart=/usr/bin/php artisan queue:work --sleep=3 --tries=3 --backoff=30 --max-time=3600
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload && systemctl enable --now depthward-queue
```
```bash
systemctl status depthward-queue --no-pager
```

`--max-time=3600` перезапускает воркер раз в час, а `deploy.sh` перезапускает его после каждого обновления.

## 9. Планировщик

Сейчас запланированных задач нет. Строку можно добавить заранее, чтобы будущие задачи заработали сами (`crontab -u www-data -e`):

```
* * * * * cd /var/www/depth-ward.com && php artisan schedule:run >> /dev/null 2>&1
```

## 10. Проверка почты

Отправьте тестовое письмо на свой адрес. Оно идёт напрямую, без очереди, так что проверяется сам SMTP:

```bash
cd /var/www/depth-ward.com && sudo -u www-data php artisan tinker --execute 'Mail::raw("Depthward mail works.", fn ($m) => $m->to("you@example.com")->subject("Depthward test"));'
```

Затем зарегистрируйтесь на сайте: письмо с подтверждением должно прийти в течение минуты, оно идёт уже через очередь. Если письма нет:

```bash
tail -n 50 /var/www/depth-ward.com/storage/logs/laravel-$(date +%F).log
```
```bash
journalctl -u depthward-queue -n 50 --no-pager
```

Частые причины:
- неверный пароль, тогда в логе будет `535 Authentication failed`;
- провайдер VPS блокирует исходящий порт 465. В этом случае поставьте `MAIL_PORT=587` и `MAIL_SCHEME=smtp`, затем выполните `sudo -u www-data php artisan optimize` и `systemctl restart depthward-queue`.

## 11. Чек-лист после запуска

- `https://depth-ward.com` открывается, замок в браузере зелёный, `http://` и `www.` перенаправляют на основной адрес;
- регистрация проходит, письмо приходит и не попадает в спам;
- «Forgot password?» присылает ссылку;
- обычный игрок видит в магазине «Purchases are not open yet»: оплату для всех включаем только с настоящим провайдером (см. ниже);
- аккаунт из `PAYMENT_TESTERS` видит плашку «Test mode» и может пройти покупку целиком: магазин → тестовая оплата → предметы на аккаунте → чек на почте;
- превью ссылки в Telegram показывает картинку с логотипом;
- `APP_DEBUG=false`: несуществующий адрес показывает обычную страницу 404, без трассировки.

## 12. Обновления

```bash
cd /var/www/depth-ward.com && ./deploy.sh
```

Скрипт запускается от `root`:
1. переводит сайт в режим обслуживания;
2. забирает код;
3. ставит зависимости;
4. собирает фронтенд;
5. возвращает права `www-data` на `storage` и `bootstrap/cache`;
6. применяет миграции и обновляет кэши от `www-data`;
7. перезапускает очередь;
8. открывает сайт.

## 13. Бэкапы

База — один файл. Копия каждую ночь, хранение 14 дней (`crontab -e` от `root`):

```
15 3 * * * mkdir -p /var/backups/depth-ward.com && sqlite3 /var/www/depth-ward.com/storage/database.sqlite ".backup '/var/backups/depth-ward.com/db-$(date +\%F).sqlite'" && find /var/backups/depth-ward.com -name 'db-*.sqlite' -mtime +14 -delete
```

Хорошо бы иногда копировать бэкапы с сервера к себе или в облако.

## 14. Перед тем как принимать деньги

- **Оплата.** В проекте пока только тестовый шлюз. На проде он покупки не принимает: магазин показывает «Purchases are not open yet», а тестовая страница оплаты отдаёт 404. Когда появится договор с платёжным провайдером, нужно подключить его драйвер и сменить `PAYMENT_DRIVER`. Ставить `PAYMENT_ALLOW_TEST=true` на публичном сайте нельзя: тогда любой игрок сможет «оплатить» кристаллы кнопкой.
- **Тестовые покупки на проде.** В `PAYMENT_TESTERS` через запятую перечислены почты аккаунтов, которым тестовый шлюз открыт (по умолчанию `info@depth-ward.com`). Зарегистрируйтесь с этой почтой, подтвердите её, и магазин заработает в тестовом режиме только для вас. После изменения `.env` выполните `sudo -u www-data php artisan optimize`. Когда подключите настоящего провайдера, список можно очистить.
- **Юридические тексты** (Terms, Privacy, Refund, Cookies) — это шаблоны. Их должен проверить юрист под вашу страну регистрации и провайдера.
- **Значок PCI DSS** в футере ставьте, только если ваш платёжный провайдер действительно сертифицирован.
