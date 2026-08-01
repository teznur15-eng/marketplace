#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
#  ScriptHub — Automated Setup Script
#  Run on your server:  bash setup.sh
#  Does everything: installs Python, Caddy, creates dirs, sets up
#  systemd services, configures Caddy reverse proxy, starts everything.
# ═══════════════════════════════════════════════════════════════════
set -euo pipefail

# ── Colors ─────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${CYAN}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ── Config ─────────────────────────────────────────────────────────
INSTALL_DIR="/opt/scripthub"
SERVICE_USER="scripthub"
PYTHON_VERSION="3.13"
DOMAIN="scripthub.techmentor.uz"
CADDY_PORT="3443"
API_PORT="8000"

info "ScriptHub Setup starting..."
info "Install dir: ${INSTALL_DIR}"
info "Domain: ${DOMAIN}:${CADDY_PORT}"

# ── Check root ────────────────────────────────────────────────────
if [[ $EUID -ne 0 ]]; then
    error "Please run as root: sudo bash setup.sh"
fi

# ── 1. System update + base packages ──────────────────────────────
info "Updating system packages..."
apt-get update -qq
apt-get upgrade -y -qq

info "Installing base packages..."
apt-get install -y -qq \
    curl wget git build-essential \
    libssl-dev libffi-dev \
    python3 python3-pip python3-venv \
    python3-dev sqlite3 \
    ufw fail2ban \
    debian-keyring debian-archive-keyring apt-transport-https

ok "Base packages installed."

# ── 2. Python (3.12+ required) ─────────────────────────────────────
# Use whatever python3 is available (3.12+ works fine)
if ! command -v python3 &>/dev/null; then
    apt-get install -y -qq python3 python3-venv python3-dev
fi
PYVER=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
info "Python found: ${PYVER}"
ok "Python ready: $(python3 --version 2>&1)"

# ── 3. Caddy ──────────────────────────────────────────────────────
if ! command -v caddy &>/dev/null; then
    info "Installing Caddy..."
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
    apt-get update -qq
    apt-get install -y -qq caddy
fi
ok "Caddy installed: $(caddy version 2>&1 | head -1)"

# ── 4. Create service user ────────────────────────────────────────
if ! id "${SERVICE_USER}" &>/dev/null; then
    info "Creating service user '${SERVICE_USER}'..."
    useradd --system --create-home --shell /bin/bash "${SERVICE_USER}"
fi
ok "Service user '${SERVICE_USER}' ready."

# ── 5. Create directory structure ─────────────────────────────────
info "Creating directory structure..."
mkdir -p "${INSTALL_DIR}/backend"
mkdir -p "${INSTALL_DIR}/backend/database"
mkdir -p "${INSTALL_DIR}/backend/storage"/{projects,images,avatars,documents,videos,backup,temp}
mkdir -p "${INSTALL_DIR}/backend/logs"
mkdir -p "${INSTALL_DIR}/deploy"

# Copy ALL files including hidden ones (.env.example, etc.)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Find the project root (parent of deploy/ or current dir)
if [[ -f "${SCRIPT_DIR}/backend/main.py" ]]; then
    PROJECT_ROOT="${SCRIPT_DIR}"
elif [[ -f "${SCRIPT_DIR}/../backend/main.py" ]]; then
    PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
else
    warn "Backend source not found alongside setup.sh."
    warn "Please copy backend/ and deploy/ to ${INSTALL_DIR} manually."
    PROJECT_ROOT=""
fi

if [[ -n "${PROJECT_ROOT}" ]]; then
    info "Copying backend files from ${PROJECT_ROOT}..."
    # Use rsync to copy everything including hidden files
    if command -v rsync &>/dev/null; then
        rsync -a --exclude='__pycache__' --exclude='*.pyc' --exclude='venv' \
            "${PROJECT_ROOT}/backend/" "${INSTALL_DIR}/backend/"
        rsync -a "${PROJECT_ROOT}/deploy/" "${INSTALL_DIR}/deploy/" 2>/dev/null || true
    else
        # Fallback: cp -a with dotglob
        shopt -s dotglob
        cp -a "${PROJECT_ROOT}/backend/"* "${INSTALL_DIR}/backend/" 2>/dev/null || true
        cp -a "${PROJECT_ROOT}/deploy/"* "${INSTALL_DIR}/deploy/" 2>/dev/null || true
        shopt -u dotglob
    fi
fi

chown -R "${SERVICE_USER}:${SERVICE_USER}" "${INSTALL_DIR}"
ok "Directories created at ${INSTALL_DIR}"

# ── 6. Python virtualenv + dependencies ──────────────────────────
info "Setting up Python virtual environment..."
if [[ ! -d "${INSTALL_DIR}/venv" ]]; then
    python3 -m venv "${INSTALL_DIR}/venv"
fi
chown -R "${SERVICE_USER}:${SERVICE_USER}" "${INSTALL_DIR}/venv"

info "Installing Python dependencies..."
sudo -u "${SERVICE_USER}" "${INSTALL_DIR}/venv/bin/pip" install --upgrade pip
sudo -u "${SERVICE_USER}" "${INSTALL_DIR}/venv/bin/pip" install -r "${INSTALL_DIR}/backend/requirements.txt"
ok "Python dependencies installed."

# ── 7. .env file ──────────────────────────────────────────────────
ENV_FILE="${INSTALL_DIR}/backend/.env"
ENV_TEMPLATE="${INSTALL_DIR}/backend/.env.example"

# If .env.example wasn't copied, create it now as a fallback
if [[ ! -f "${ENV_TEMPLATE}" ]]; then
    info "Creating .env.example fallback..."
    cat > "${ENV_TEMPLATE}" << 'ENVEOF'
BOT_TOKEN=
ADMIN_IDS=
BOT_USERNAME=ScriptHubBot
BACKEND_URL=https://scripthub.techmentor.uz:3443
FRONTEND_URL=https://scripthub.vercel.app
API_HOST=127.0.0.1
API_PORT=8000
DATABASE_URL=sqlite+aiosqlite:///./database/scripthub.db
SECRET_KEY=change-this-to-a-long-random-string
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080
STORAGE_PATH=./storage
MAX_UPLOAD_MB=200
CADDY_DOMAIN=scripthub.techmentor.uz
CADDY_PORT=3443
LOG_PATH=./logs
ENVEOF
fi

if [[ ! -f "${ENV_FILE}" ]]; then
    info "Creating .env from template..."
    cp "${ENV_TEMPLATE}" "${ENV_FILE}"

    # Generate a random secret key
    SECRET=$(openssl rand -hex 32)
    sed -i "s|change-this-to-a-long-random-string|${SECRET}|g" "${ENV_FILE}"

    # Prompt for bot token
    echo ""
    warn "You need a Telegram Bot Token from @BotFather."
    read -rp "Paste your BOT_TOKEN: " BOT_TOKEN
    sed -i "s|your_telegram_bot_token_here|${BOT_TOKEN}|g" "${ENV_FILE}"

    # Prompt for admin Telegram IDs
    echo ""
    read -rp "Enter your Telegram user ID (find via @userinfobot): " ADMIN_ID
    sed -i "s|123456789,987654321|${ADMIN_ID}|g" "${ENV_FILE}"

    # Set paths for production
    sed -i "s|./storage|${INSTALL_DIR}/backend/storage|g" "${ENV_FILE}"
    sed -i "s|./database|${INSTALL_DIR}/backend/database|g" "${ENV_FILE}"
    sed -i "s|./logs|${INSTALL_DIR}/backend/logs|g" "${ENV_FILE}"

    # Set frontend URL
    echo ""
    read -rp "Enter your Vercel frontend URL (e.g. https://scripthub.vercel.app): " FRONTEND_URL
    sed -i "s|https://scripthub.vercel.app|${FRONTEND_URL}|g" "${ENV_FILE}"

    chown "${SERVICE_USER}:${SERVICE_USER}" "${ENV_FILE}"
    ok ".env created with your settings."
else
    ok ".env already exists — skipping."
fi

# ── 8. Caddy configuration ───────────────────────────────────────
info "Configuring Caddy..."
CADDYFILE="/etc/caddy/Caddyfile"
cp "${INSTALL_DIR}/deploy/Caddyfile" "${CADDYFILE}"

# Update domain if different
sed -i "s|scripthub.techmentor.uz|${DOMAIN}|g" "${CADDYFILE}"
sed -i "s|admin@techmentor.uz|admin@${DOMAIN#scripthub.}|g" "${CADDYFILE}"

# Update storage path in Caddyfile
sed -i "s|/opt/scripthub/backend/storage|${INSTALL_DIR}/backend/storage|g" "${CADDYFILE}"

ok "Caddyfile installed at ${CADDYFILE}"

# ── 9. systemd service for FastAPI backend ────────────────────────
info "Creating systemd service for ScriptHub backend..."
cat > /etc/systemd/system/scripthub.service << EOF
[Unit]
Description=ScriptHub Backend (FastAPI + Aiogram)
After=network.target

[Service]
Type=simple
User=${SERVICE_USER}
Group=${SERVICE_USER}
WorkingDirectory=${INSTALL_DIR}/backend
EnvironmentFile=${INSTALL_DIR}/backend/.env
ExecStart=${INSTALL_DIR}/venv/bin/uvicorn main:app --host 127.0.0.1 --port ${API_PORT} --workers 1
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable scripthub
ok "Backend systemd service created."

# ── 10. Caddy systemd service ─────────────────────────────────────
info "Enabling Caddy..."
systemctl enable caddy
systemctl restart caddy
ok "Caddy started."

# ── 11. Firewall ──────────────────────────────────────────────────
info "Configuring firewall (UFW)..."
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp       # SSH
ufw allow 80/tcp       # HTTP (Caddy cert challenge)
ufw allow 443/tcp     # HTTPS
ufw allow ${CADDY_PORT}/tcp  # ScriptHub backend
ufw --force enable
ok "Firewall configured: SSH(22), HTTP(80), HTTPS(443), Backend(${CADDY_PORT})"

# ── 12. Start backend ──────────────────────────────────────────────
info "Starting ScriptHub backend..."
systemctl restart scripthub
sleep 3

if systemctl is-active --quiet scripthub; then
    ok "ScriptHub backend is running!"
else
    error "Backend failed to start. Check: journalctl -u scripthub -f"
fi

# ── 13. Show status ───────────────────────────────────────────────
echo ""
echo "════════════════════════════════════════════════════════════════"
echo -e "${GREEN}  ✅ ScriptHub setup complete!${NC}"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "  Backend:     http://127.0.0.1:${API_PORT}"
echo "  Public API:  https://${DOMAIN}:${CADDY_PORT}"
echo "  Health:      https://${DOMAIN}:${CADDY_PORT}/health"
echo "  API Docs:    https://${DOMAIN}:${CADDY_PORT}/api/docs"
echo ""
echo "  Commands:"
echo "    systemctl status scripthub    # Check backend"
echo "    systemctl restart scripthub   # Restart backend"
echo "    journalctl -u scripthub -f    # View logs"
echo "    systemctl restart caddy       # Restart proxy"
echo ""
warn "  Make sure your DNS A record for ${DOMAIN} points to this server."
warn "  Caddy will auto-provision SSL certificates on first request."
echo ""
