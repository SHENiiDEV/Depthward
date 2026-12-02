# Деплой Depthward на VPS

Домен: **depth-ward.com**. На сервере уже есть PHP 8.4-FPM, nginx и certbot.

Как всё устроено на сервере:

```
браузер ──HTTPS──> nginx ──> php8.4-fpm ──> Laravel (/var/www/depthward)
                                   │
                                   ├─ SQLite: database/database.sqlite
                                   └─ очередь писем (таблица jobs)
                                            ▲
             systemd: depthward-queue ──────┘  отправляет письма через mail.privateemail.com:465
```

Все письма (приветствие, сброс пароля, чеки) уходят **через очередь**. Без запущенного `depthward-queue` они не отправятся, поэтому шаг 9 обязателен.

Команды ниже рассчитаны на Ubuntu/Debian. Пользователь деплоя называется `deploy`. Если вы работаете под другим, замените имя.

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

## 3. Пользователь и папка

```bash
sudo adduser --disabled-password --gecos "" deploy
```
```bash
sudo usermod -aG www-data deploy
```
```bash
sudo mkdir -p /var/www/depthward && sudo chown deploy:www-data /var/www/depthward
```

Дальше всё делается от имени `deploy`:
```bash
sudo -iu deploy
```

## 4. Код

Репозиторий приватный, поэтому на сервере нужен deploy key.

```bash
ssh-keygen -t ed25519 -C "depthward-vps" -f ~/.ssh/id_ed25519 -N ""
```
```bash
cat ~/.ssh/id_ed25519.pub
```

Добавьте этот ключ в GitHub: репозиторий → Settings → Deploy keys → *Add deploy key*, только чтение. Затем клонируйте ветку, которую выкатываете. Сейчас вся работа лежит в `claude/magical-volta-018zij`. Удобнее сначала влить её в `main` и деплоить `main`.

```bash
git clone --branch main git@github.com:SHENiiDEV/Depthward.git /var/www/depthward
```
```bash
cd /var/www/depthward
```

## 5. .env

```bash
cp .env.production.example .env
```
```bash
chmod 640 .env
```

Откройте `.env` (`nano .env`) и заполните строки с пометкой `FILL IN`:

- `MAIL_PASSWORD`: пароль ящика `info@depth-ward.com`;
- `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_REG_NUMBER`: реквизиты компании, они видны в футере, юридических документах и чеках;
- `PAYMENT_CALLBACK_SECRET`: случайная строка из команды ниже.

```bash
openssl rand -hex 32
```

`APP_KEY` сгенерируется на шаге 6. Если пароль почты содержит `#`, пробелы или кавычки, возьмите его в двойные кавычки: `MAIL_PASSWORD="..."`.

## 6. Установка

```bash
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
```
```bash
php artisan key:generate --force
```
```bash
touch database/database.sqlite
```
```bash
php artisan migrate --force
```
```bash
npm ci --no-audit --no-fund && npm run build
```
```bash
php artisan optimize
```

Права: PHP-FPM (`www-data`) должен писать в `storage`, `bootstrap/cache` и в папку `database`, потому что SQLite создаёт рядом с базой служебные файлы.

```bash
chgrp -R www-data storage bootstrap/cache database && chmod -R ug+rwX storage bootstrap/cache database
```
```bash
find storage bootstrap/cache database -type d -exec chmod g+s {} +
```
```bash
chgrp www-data .env
```

`g+s` нужен, чтобы новые файлы (логи, кэш) сразу получали группу `www-data`, кто бы их ни создал: вы под `deploy` или воркер очереди. Добавьте `umask 002` в `~/.bashrc` пользователя `deploy`, тогда эти файлы будут доступны группе на запись.

## 7. nginx

Выйдите из `deploy` (`exit`) и создайте `/etc/nginx/sites-available/depthward`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name depth-ward.com www.depth-ward.com;

    root /var/www/depthward/public;
    index index.php;
    charset utf-8;
    client_max_body_size 8m;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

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

    # Арт, кадры шапки, трейлер и иконки.
    location ~* ^/art/|\.(?:ico|png|svg|webp|jpg|mp4|webm|webmanifest)$ {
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
    gzip_types text/css application/javascript application/json image/svg+xml;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/depthward /etc/nginx/sites-enabled/
```
```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 8. HTTPS

```bash
sudo certbot --nginx -d depth-ward.com -d www.depth-ward.com --redirect
```

Certbot сам добавит блок на 443 и редирект с http. После этого сайт должен открываться по `https://depth-ward.com`. Cookie сессии работают только по HTTPS (`SESSION_SECURE_COOKIE=true`), поэтому по http войти не получится, и это нормально.

## 9. Очередь писем (обязательно)

Создайте `/etc/systemd/system/depthward-queue.service`:

```ini
[Unit]
Description=Depthward queue worker (mail)
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/depthward
ExecStart=/usr/bin/php artisan queue:work --sleep=3 --tries=3 --backoff=30 --max-time=3600
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now depthward-queue
```
```bash
systemctl status depthward-queue --no-pager
```

`--max-time=3600` перезапускает воркер раз в час, а `deploy.sh` перезапускает его после каждого обновления.

## 10. Планировщик

Сейчас запланированных задач нет. Строку можно добавить заранее, чтобы будущие задачи заработали сами (`sudo crontab -u www-data -e`):

```
* * * * * cd /var/www/depthward && php artisan schedule:run >> /dev/null 2>&1
```

## 11. Проверка почты

Отправьте тестовое письмо на свой адрес. Оно идёт напрямую, без очереди, так что проверяется сам SMTP:

```bash
cd /var/www/depthward && sudo -u www-data php artisan tinker --execute 'Mail::raw("Depthward mail works.", fn ($m) => $m->to("you@example.com")->subject("Depthward test"));'
```

Затем зарегистрируйтесь на сайте: письмо с подтверждением должно прийти в течение минуты, оно идёт уже через очередь. Если письма нет:

```bash
tail -n 50 /var/www/depthward/storage/logs/laravel-$(date +%F).log
```
```bash
journalctl -u depthward-queue -n 50 --no-pager
```

Частые причины:
- неверный пароль, тогда в логе будет `535 Authentication failed`;
- провайдер VPS блокирует исходящий порт 465. В этом случае поставьте `MAIL_PORT=587` и `MAIL_SCHEME=smtp`, затем выполните `php artisan optimize` и `sudo systemctl restart depthward-queue`.

## 12. Чек-лист после запуска

- `https://depth-ward.com` открывается, замок в браузере зелёный, `http://` и `www.` перенаправляют на основной адрес;
- регистрация проходит, письмо приходит и не попадает в спам;
- «Forgot password?» присылает ссылку;
- в магазине видна надпись «Purchases are not open yet»: оплату включаем только с настоящим провайдером (см. ниже);
- превью ссылки в Telegram показывает картинку с логотипом;
- `APP_DEBUG=false`: несуществующий адрес показывает обычную страницу 404, без трассировки.

## 13. Обновления

На сервере, от имени `deploy`:

```bash
cd /var/www/depthward && ./deploy.sh
```

Скрипт:
1. переводит сайт в режим обслуживания;
2. забирает код;
3. ставит зависимости;
4. собирает фронтенд;
5. применяет миграции;
6. обновляет кэши;
7. перезапускает очередь;
8. открывает сайт.

## 14. Бэкапы

База — один файл. Копия каждую ночь, хранение 14 дней (`crontab -u deploy -e`):

```
15 3 * * * mkdir -p /var/backups/depthward && sqlite3 /var/www/depthward/database/database.sqlite ".backup '/var/backups/depthward/db-$(date +\%F).sqlite'" && find /var/backups/depthward -name 'db-*.sqlite' -mtime +14 -delete
```

Папке нужен владелец `deploy`:
```bash
sudo mkdir -p /var/backups/depthward && sudo chown deploy /var/backups/depthward
```

Хорошо бы иногда копировать бэкапы с сервера к себе или в облако.

## 15. Перед тем как принимать деньги

- **Оплата.** В проекте пока только тестовый шлюз. На проде он покупки не принимает: магазин показывает «Purchases are not open yet», а тестовая страница оплаты отдаёт 404. Когда появится договор с платёжным провайдером, нужно подключить его драйвер и сменить `PAYMENT_DRIVER`. Ставить `PAYMENT_ALLOW_TEST=true` на публичном сайте нельзя: тогда любой игрок сможет «оплатить» кристаллы кнопкой.
- **Юридические тексты** (Terms, Privacy, Refund, Cookies) — это шаблоны. Их должен проверить юрист под вашу страну регистрации и провайдера.
- **Значок PCI DSS** в футере ставьте, только если ваш платёжный провайдер действительно сертифицирован.
