#!/usr/bin/env bash
# Scrivo: one-time setup on a fresh Oracle Cloud "Always Free" server (Ubuntu 24.04).
#
# Run it on the server as the default "ubuntu" user:
#   curl -fsSL https://raw.githubusercontent.com/BoumedineHaythem/writeWise/main/deploy/oracle/setup.sh -o setup.sh
#   bash setup.sh                    # uses a free <your-ip>.sslip.io address for HTTPS
#   bash setup.sh scrivo.example.com # or your own domain (point its DNS A record at the server first)
#
# It installs Node.js 22, Caddy (HTTPS) and SQLite tools, downloads Scrivo, builds it,
# asks for your Gemini key, keeps the app running with systemd, opens the firewall for the
# web, and backs the database up every day. Safe to run again.
set -euo pipefail

DOMAIN="${1:-}"
REPO_URL="${REPO_URL:-https://github.com/BoumedineHaythem/writeWise.git}"
BRANCH="${BRANCH:-main}"
APP_DIR=/opt/scrivo
DATA_DIR=/var/lib/scrivo
BACKUP_DIR=/var/backups/scrivo
APP_USER=scrivo
PORT=3001

say() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

if [ "$(id -u)" -eq 0 ]; then
  echo "Run this as the normal 'ubuntu' user (it uses sudo when needed), not as root." >&2
  exit 1
fi

# ── 1. A little swap, so building works on the 1 GB servers too ──
if [ "$(free -m | awk '/^Mem:/ {print $2}')" -lt 2000 ] && ! swapon --show | grep -q /swapfile; then
  say "Adding 2 GB of swap (this server has little memory)"
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile >/dev/null
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

# ── 2. System packages: Node.js 22, Caddy, git, sqlite3 ──
say "Installing Node.js 22, Caddy, git and sqlite3"
sudo apt-get update -y
sudo apt-get install -y ca-certificates curl gnupg git sqlite3 debian-keyring debian-archive-keyring apt-transport-https netfilter-persistent iptables-persistent

if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  sudo apt-get update -y
  sudo apt-get install -y caddy
fi

# ── 3. App user, folders and code ──
say "Downloading Scrivo ($BRANCH)"
id "$APP_USER" >/dev/null 2>&1 || sudo useradd --system --create-home --home-dir "/home/$APP_USER" --shell /usr/sbin/nologin "$APP_USER"
sudo mkdir -p "$APP_DIR" "$DATA_DIR" "$BACKUP_DIR"
sudo chown "$APP_USER:$APP_USER" "$APP_DIR" "$DATA_DIR"
if [ -d "$APP_DIR/.git" ]; then
  sudo -u "$APP_USER" git -C "$APP_DIR" fetch --quiet origin "$BRANCH"
  sudo -u "$APP_USER" git -C "$APP_DIR" checkout --quiet "$BRANCH"
  sudo -u "$APP_USER" git -C "$APP_DIR" reset --quiet --hard "origin/$BRANCH"
else
  sudo -u "$APP_USER" git clone --quiet --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi

say "Installing packages and building (a few minutes on a small server)"
sudo -u "$APP_USER" bash -c "cd '$APP_DIR' && npm ci --no-audit --no-fund && npm run build"

# ── 4. Settings, with the Gemini key kept private ──
ENV_FILE="$APP_DIR/.env"
if [ ! -f "$ENV_FILE" ]; then
  say "Your Gemini API key"
  echo "Paste your Gemini key and press Enter (nothing shows while you type)."
  echo "Leave it empty to run with the built-in checker only (no AI)."
  read -rs GEMINI_KEY
  echo
  sudo -u "$APP_USER" tee "$ENV_FILE" >/dev/null <<EOF
PORT=$PORT
HOST=127.0.0.1
DB_PATH=$DATA_DIR/scrivo.db
GEMINI_API_KEY=$GEMINI_KEY
EOF
  sudo chmod 600 "$ENV_FILE"
  unset GEMINI_KEY
else
  echo "Keeping the existing settings in $ENV_FILE"
fi

# ── 5. Keep Scrivo running (starts on boot, restarts if it crashes) ──
say "Setting up the Scrivo service"
sudo tee /etc/systemd/system/scrivo.service >/dev/null <<EOF
[Unit]
Description=Scrivo
After=network-online.target
Wants=network-online.target

[Service]
User=$APP_USER
WorkingDirectory=$APP_DIR
Environment=NODE_ENV=production
ExecStart=/usr/bin/node --env-file=$ENV_FILE server/start.js
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
ReadWritePaths=$DATA_DIR

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now scrivo
sudo systemctl restart scrivo

# ── 6. HTTPS with Caddy ──
if [ -z "$DOMAIN" ]; then
  IP="$(curl -fsS https://api.ipify.org || true)"
  if [ -z "$IP" ]; then
    echo "Couldn't find this server's public IP. Run again with your domain: bash setup.sh your.domain" >&2
    exit 1
  fi
  DOMAIN="$(echo "$IP" | tr . -).sslip.io"
fi
say "Serving Scrivo at https://$DOMAIN"
sudo tee /etc/caddy/Caddyfile >/dev/null <<EOF
$DOMAIN {
  encode zstd gzip
  reverse_proxy 127.0.0.1:$PORT
}
EOF
sudo systemctl reload caddy || sudo systemctl restart caddy

# ── 7. Open the server's own firewall for the web (Oracle's Ubuntu images block it) ──
for p in 80 443; do
  sudo iptables -C INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT 2>/dev/null ||
    sudo iptables -I INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT
done
sudo netfilter-persistent save >/dev/null

# ── 8. A database backup every night, keeping two weeks ──
sudo tee /etc/cron.daily/scrivo-backup >/dev/null <<EOF
#!/bin/sh
[ -f $DATA_DIR/scrivo.db ] || exit 0
sqlite3 $DATA_DIR/scrivo.db ".backup '$BACKUP_DIR/scrivo-\$(date +%F).db'"
find $BACKUP_DIR -name 'scrivo-*.db' -mtime +14 -delete
EOF
sudo chmod 755 /etc/cron.daily/scrivo-backup

# ── Done ──
sleep 2
if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null; then
  say "Scrivo is running."
else
  echo "Scrivo did not answer yet. See what happened with: sudo journalctl -u scrivo -n 50" >&2
fi
cat <<EOF

  Open:            https://$DOMAIN   (the HTTPS certificate can take a minute the first time)
  Update later:    bash $APP_DIR/deploy/oracle/update.sh
  App log:         sudo journalctl -u scrivo -f
  Backups:         $BACKUP_DIR (one per day, kept 14 days)

  If the page doesn't open, check that ports 80 and 443 are open in Oracle's
  "Security List" for this server (step 4 in deploy/oracle/README.md).
EOF
