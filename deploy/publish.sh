#!/bin/sh
set -eu
cd /srv/yungu-snowball
file=/srv/caddy/Caddyfile
cmp after-http "$file"
test "$(readlink current)" = releases/r1
test -s .env.signing
node --check releases/r2/server.cjs
cat before-http releases/r2/game.caddy > after-game
docker exec -i caddy caddy validate --adapter caddyfile --config - < after-game
cp -p /etc/systemd/system/yungu-snowball.service r1.service
install -m644 releases/r2/yungu-snowball.service /etc/systemd/system/
ln -s releases/r2 next
mv -Tf next current
systemctl daemon-reload
systemctl restart yungu-snowball
curl -fs --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:3210/healthz
cmp after-http "$file"
cat after-game > "$file"
docker kill --signal=USR1 caddy
sleep 2
echo "(configure health-check URLs for your host)"
echo
curl -sS -H 'Host: snow.example.com' http://127.0.0.1/
