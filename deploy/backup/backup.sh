#!/bin/sh
set -eu
STAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p "$BACKUP_DIR/db" "$BACKUP_DIR/media"

# Daily DB dump, keep 14
pg_dump -Fc -f "$BACKUP_DIR/db/neyroport_${STAMP}.dump"
find "$BACKUP_DIR/db" -type f -name '*.dump' -mtime +14 -delete

# Weekly media tar on Sundays, keep 4
DOW=$(date +%u)
if [ "$DOW" = "7" ] && [ -d /media ]; then
  tar -czf "$BACKUP_DIR/media/media_${STAMP}.tar.gz" -C /media .
  find "$BACKUP_DIR/media" -type f -name '*.tar.gz' -mtime +28 -delete
fi

echo "backup ok $STAMP"
