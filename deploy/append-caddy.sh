#!/bin/sh
set -eu
cd /srv/yungu-snowball
file=/srv/caddy/Caddyfile
case "$1" in
  http) expected=0aedf8067b7eb831fd7b6c23e1f9ffa3c8771aa40f7430ee70a583b5bbe5bde0 ;;
  https) expected=$(sha256sum after-http | cut -d' ' -f1) ;;
  *) exit 1 ;;
esac
check() { echo "$expected  $file" | sha256sum -c -; }
check
test ! -e "before-$1"
cp -p "$file" "before-$1"
cat "$file" "$1.caddy" > "after-$1"
docker exec -i caddy caddy validate --adapter caddyfile --config - < "after-$1"
check
# This file is a Docker bind mount; keep the inode intact.
cat "after-$1" > "$file"
docker kill --signal=USR1 caddy
