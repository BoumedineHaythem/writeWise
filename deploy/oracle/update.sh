#!/usr/bin/env bash
# Scrivo: put the latest code from GitHub live. Run on the server as the "ubuntu" user:
#   bash /opt/scrivo/deploy/oracle/update.sh
# Your settings (.env), database and backups are not touched.
set -euo pipefail

APP_DIR=/opt/scrivo
APP_USER=scrivo
BRANCH="${BRANCH:-$(sudo -u "$APP_USER" git -C "$APP_DIR" rev-parse --abbrev-ref HEAD)}"

echo "==> Back up the database first"
sudo /etc/cron.daily/scrivo-backup || true

echo "==> Getting the latest $BRANCH"
sudo -u "$APP_USER" git -C "$APP_DIR" fetch --quiet origin "$BRANCH"
sudo -u "$APP_USER" git -C "$APP_DIR" reset --quiet --hard "origin/$BRANCH"

echo "==> Installing and building"
sudo -u "$APP_USER" bash -c "cd '$APP_DIR' && npm ci --no-audit --no-fund && npm run build"

echo "==> Restarting"
sudo systemctl restart scrivo
sleep 2
if curl -fsS http://127.0.0.1:3001/api/health >/dev/null; then
  echo "Scrivo is updated and running ($(sudo -u "$APP_USER" git -C "$APP_DIR" log -1 --format='%h %s'))."
else
  echo "Scrivo did not start. See: sudo journalctl -u scrivo -n 50" >&2
  exit 1
fi
