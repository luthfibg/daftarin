#!/usr/bin/env bash
# Cadangan database harian. Menyimpan 14 hari terakhir di ~/backups/daftarin.
set -euo pipefail
umask 077

APP="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$HOME/backups/daftarin"
mkdir -p "$DIR"

get() {
    grep -E "^$1=" "$APP/.env" | head -n 1 | cut -d= -f2- | tr -d '\r' | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

# Kredensial lewat file sementara agar password tidak terlihat di daftar proses.
CNF="$(mktemp)"
trap 'rm -f "$CNF"' EXIT
printf '[client]\nhost=%s\nuser=%s\npassword="%s"\n' \
    "$(get DB_HOST)" "$(get DB_USERNAME)" "$(get DB_PASSWORD)" > "$CNF"

DUMP="$(command -v mariadb-dump || command -v mysqldump)"
FILE="$DIR/daftarin-$(date +%Y%m%d-%H%M).sql.gz"

"$DUMP" --defaults-extra-file="$CNF" --single-transaction "$(get DB_DATABASE)" | gzip > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"

find "$DIR" -name 'daftarin-*.sql.gz' -mtime +14 -delete
echo "Cadangan tersimpan: $FILE"

# Foto undangan tidak ada di database, jadi dicadangkan terpisah.
if [ -d "$APP/storage/app/private/weddings" ]; then
    FOTO="$DIR/daftarin-foto-$(date +%Y%m%d-%H%M).tar.gz"
    tar -czf "$FOTO.tmp" -C "$APP/storage/app/private" weddings
    mv "$FOTO.tmp" "$FOTO"
    find "$DIR" -name 'daftarin-foto-*.tar.gz' -mtime +14 -delete
    echo "Cadangan foto tersimpan: $FOTO"
fi
