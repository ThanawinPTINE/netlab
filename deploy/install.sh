#!/usr/bin/env bash
# NETLab — first-install / re-install script, run ON THE SERVER with sudo.
#
# Idempotent: safe to run again after a failed attempt or to redeploy a new
# build. It never touches /opt/netlab/netlab.db and never overwrites an
# existing /opt/netlab/.env, so student data and the API key survive a rerun.
#
# Expects the payload already uploaded to /tmp/netlab (see DEPLOY.md §1):
#   main.py db.py session.py backup_db.py requirements.txt
#   dist/                          (the built frontend)
#   netlab-backend.service  nginx-netlab-ip.conf  env.example
#
#   sudo bash /tmp/netlab/install.sh
#
# MODE is the nginx config to install: "ip" (http on the bare LAN IP, no login)
# or "domain" (https, the real deployment). Default "ip".
set -euo pipefail

SRC=/tmp/netlab
APP=/opt/netlab
MODE="${MODE:-ip}"

die() { echo "ERROR: $*" >&2; exit 1; }
[[ $EUID -eq 0 ]] || die "run with sudo"
[[ -d $SRC ]] || die "$SRC not found — upload the payload first (DEPLOY.md §1)"
for f in main.py db.py session.py backup_db.py requirements.txt; do
    [[ -f $SRC/$f ]] || die "missing $SRC/$f"
done
[[ -d $SRC/dist ]] || die "missing $SRC/dist — run 'npm --prefix frontend run build' and upload it"

echo "==> packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq nginx python3 python3-venv

echo "==> service account and directories"
# --system: no password, no login shell, never a way in
id -u netlab >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin netlab
mkdir -p "$APP/frontend" "$APP/backups"

echo "==> backend code"
install -m 644 "$SRC"/main.py "$SRC"/db.py "$SRC"/session.py "$SRC"/backup_db.py "$SRC"/requirements.txt "$APP/"

echo "==> frontend"
# Staged swap, not rm -rf: a student loading the page mid-copy would otherwise
# get an HTML file naming bundles that are not there yet.
rm -rf "$APP/frontend/dist.new"
cp -r "$SRC/dist" "$APP/frontend/dist.new"
rm -rf "$APP/frontend/dist.old"
[[ -d $APP/frontend/dist ]] && mv "$APP/frontend/dist" "$APP/frontend/dist.old"
mv "$APP/frontend/dist.new" "$APP/frontend/dist"

echo "==> python environment"
[[ -x $APP/venv/bin/python ]] || python3 -m venv "$APP/venv"
"$APP/venv/bin/pip" install -q --upgrade pip
"$APP/venv/bin/pip" install -q -r "$APP/requirements.txt"

echo "==> .env"
if [[ -f $APP/.env ]]; then
    echo "    keeping the existing $APP/.env (delete it by hand to regenerate)"
else
    [[ -f $SRC/env.example ]] || die "no $APP/.env and no $SRC/env.example to build one from"
    # A fresh signing key per server: reusing the dev key would let a token
    # minted on a laptop authenticate as any student here.
    SECRET=$("$APP/venv/bin/python" -c 'import secrets; print(secrets.token_urlsafe(48))')
    IP=$(hostname -I | awk '{print $1}')
    sed -e "s|^SECRET_KEY=.*|SECRET_KEY=$SECRET|" \
        -e "s|^ALLOWED_ORIGINS=.*|ALLOWED_ORIGINS=http://$IP|" \
        "$SRC/env.example" > "$APP/.env"
    # Say what is actually in the file. An unconditional "key is blank" line
    # sent us hunting for a missing key that was there all along.
    if grep -q '^OPENROUTER_API_KEY=.\+' "$APP/.env"; then
        echo "    wrote $APP/.env (OPENROUTER_API_KEY present)"
    else
        echo "    wrote $APP/.env — OPENROUTER_API_KEY is BLANK, fill it in before the AI tutor works"
    fi
fi
chmod 600 "$APP/.env"

chown -R netlab:netlab "$APP"

# SQLite creates the database 644, so every local account on the server could
# read student names, emails and progress. Nginx already refuses to serve *.db,
# but that only covers the web; this covers the filesystem.
[[ -f $APP/netlab.db ]] && chmod 600 "$APP"/netlab.db*
chmod 700 "$APP/backups"

echo "==> nightly backup"
# 03:00 Thai time, 30 snapshots kept by backup_db.py itself. Written as a
# drop-in rather than `crontab -u netlab -e` so a rerun replaces it instead of
# appending a second copy of the same line.
cat > /etc/cron.d/netlab-backup <<'CRON'
# NETLab database snapshot — keeps the last 30 in /opt/netlab/backups
0 3 * * * netlab cd /opt/netlab && /opt/netlab/venv/bin/python backup_db.py >> /opt/netlab/backups/backup.log 2>&1
CRON
chmod 644 /etc/cron.d/netlab-backup

echo "==> systemd"
install -m 644 "$SRC/netlab-backend.service" /etc/systemd/system/netlab-backend.service
systemctl daemon-reload
systemctl enable --now netlab-backend
systemctl restart netlab-backend

echo "==> nginx ($MODE)"
case "$MODE" in
    ip)     CONF=nginx-netlab-ip.conf ;;
    domain) CONF=nginx-netlab.conf ;;
    *)      die "MODE must be 'ip' or 'domain', got '$MODE'" ;;
esac
[[ -f $SRC/$CONF ]] || die "missing $SRC/$CONF"
install -m 644 "$SRC/$CONF" /etc/nginx/sites-available/netlab
ln -sfn /etc/nginx/sites-available/netlab /etc/nginx/sites-enabled/netlab
# Ubuntu's stock site is also default_server on :80 and would win the conflict
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "==> check"
sleep 2
for i in $(seq 1 10); do
    if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1; then break; fi
    sleep 1
done
echo -n "backend  : "; curl -fsS http://127.0.0.1:8000/health || echo "FAILED — journalctl -u netlab-backend -n 50"
echo
echo -n "frontend : "; curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1/index.html || echo FAILED
echo -n "api/nginx: "; curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1/api/health || echo FAILED
echo
echo "done — http://$(hostname -I | awk '{print $1}')/"
