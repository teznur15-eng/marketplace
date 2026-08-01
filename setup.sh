#!/usr/bin/env bash
# ==============================================================================
# WENTRIC CODE MARKETPLACE - AQLLIY SETUP VA DEPLOY SCRIPT (setup.sh)
# ==============================================================================
# Ushbu script .env faylini tekshiradi, eksport va API kalitlarini so'raydi,
# loyihani quradi (build) va Caddy / Node.js serverni tayyorlaydi.
# ==============================================================================

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}"
echo "================================================================="
echo "        WENTRIC CODE MARKETPLACE — DEPLOYMENT & SETUP           "
echo "================================================================="
echo -e "${NC}"

# 1. .env faylini tekshirish yoki yaratish
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}[!] .env fayli topilmadi. .env.example asosida yangi fayl yasalmoqda...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
    else
        touch .env
    fi
fi

# .env dan o'zgaruvchining qiymatini o'qib olish funksiyasi
get_env_val() {
    local key="$1"
    local val=""
    if [ -f ".env" ]; then
        val=$(grep -E "^${key}=" .env | cut -d'=' -f2- | tr -d '"' | tr -d "'")
    fi
    echo "$val"
}

# .env ga o'zgaruvchi yozish/yoki yangilash funksiyasi
set_env_val() {
    local key="$1"
    local val="$2"
    if grep -q -E "^${key}=" .env; then
        # OS-agnostic sed
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' "s|^${key}=.*|${key}=\"${val}\"|" .env
        else
            sed -i "s|^${key}=.*|${key}=\"${val}\"|" .env
        fi
    else
        echo "${key}=\"${val}\"" >> .env
    fi
}

echo -e "${BLUE}[1/4] Environment (.env) API kalitlar va domen nazorati:${NC}"

# DOMAIN tekshirish
DOMAIN_VAL=$(get_env_val "DOMAIN")
if [ -z "$DOMAIN_VAL" ] || [ "$DOMAIN_VAL" == "localhost" ]; then
    echo -e "${YELLOW}  > Server domeni (DOMAIN) qiymatini kiriting (masalan: market.wentric.uz yoki localhost):${NC}"
    read -p "    DOMAIN [localhost]: " INPUT_DOMAIN
    INPUT_DOMAIN=${INPUT_DOMAIN:-localhost}
    set_env_val "DOMAIN" "$INPUT_DOMAIN"
    echo -e "${GREEN}    ✓ DOMAIN set to: $INPUT_DOMAIN${NC}"
else
    echo -e "${GREEN}  ✓ DOMAIN mavjud: ${DOMAIN_VAL}${NC}"
fi

# TELEGRAM_BOT_TOKEN tekshirish
TG_TOKEN=$(get_env_val "TELEGRAM_BOT_TOKEN")
if [ -z "$TG_TOKEN" ] || [ "$TG_TOKEN" == "YOUR_TELEGRAM_BOT_TOKEN" ]; then
    echo -e "${YELLOW}  > Telegram Bot Token kiriting (BotFather'dan olingan API Token):${NC}"
    read -p "    TELEGRAM_BOT_TOKEN: " INPUT_TOKEN
    if [ -n "$INPUT_TOKEN" ]; then
        set_env_val "TELEGRAM_BOT_TOKEN" "$INPUT_TOKEN"
        echo -e "${GREEN}    ✓ TELEGRAM_BOT_TOKEN saqlandi${NC}"
    else
        echo -e "${YELLOW}    ! Token kiritilmadi, o'tkazib yuborildi${NC}"
    fi
else
    echo -e "${GREEN}  ✓ TELEGRAM_BOT_TOKEN mavjud${NC}"
fi

# GEMINI_API_KEY tekshirish
GEMINI_KEY=$(get_env_val "GEMINI_API_KEY")
if [ -z "$GEMINI_KEY" ] || [ "$GEMINI_KEY" == "MY_GEMINI_API_KEY" ]; then
    echo -e "${YELLOW}  > Gemini API Key (AI tavsiflar va generator uchun, opsional):${NC}"
    read -p "    GEMINI_API_KEY: " INPUT_GEMINI
    if [ -n "$INPUT_GEMINI" ]; then
        set_env_val "GEMINI_API_KEY" "$INPUT_GEMINI"
        echo -e "${GREEN}    ✓ GEMINI_API_KEY saqlandi${NC}"
    fi
else
    echo -e "${GREEN}  ✓ GEMINI_API_KEY mavjud${NC}"
fi

echo ""
echo -e "${BLUE}[2/4] Node.js paketlarini tekshirish va o'rnatish:${NC}"
if [ -f "package.json" ]; then
    echo -e "  > npm install ishga tushmoqda..."
    npm install --silent
    echo -e "${GREEN}  ✓ Paketlar muvaffaqiyatli o'rnatildi${NC}"
fi

echo ""
echo -e "${BLUE}[3/4] Loyihani qurish (Production Build):${NC}"
if grep -q '"build"' package.json; then
    echo -e "  > npm run build..."
    npm run build
    echo -e "${GREEN}  ✓ Build yakunlandi (dist/ fayllari tayyor)${NC}"
fi

echo ""
echo -e "${BLUE}[4/4] Caddy va Server holatini tekshirish:${NC}"
if command -v caddy &> /dev/null; then
    echo -e "${GREEN}  ✓ Caddy o'rnatilgan (${NC}$(caddy version | head -n 1)${GREEN})${NC}"
    echo -e "${CYAN}  > Caddy web serverini ishga tushirish uchun quyidagi buyruqni berishingiz mumkin:${NC}"
    echo -e "    ${YELLOW}caddy run --config Caddyfile${NC}"
else
    echo -e "${YELLOW}  ! Caddy topilmadi. Agar VPS'da bo'lsangiz: 'sudo apt install caddy' orqali o'rnating.${NC}"
fi

echo ""
echo -e "${GREEN}=================================================================${NC}"
echo -e "${GREEN}   Barcha tayyorgarliklar muvaffaqiyatli yakunlandi!           ${NC}"
echo -e "${GREEN}   1. Express/Node.js serverni yurgizish: ${YELLOW}npm start${NC}"
echo -e "${GREEN}   2. HTTPS Caddy proxy yurgizish:         ${YELLOW}caddy run --config Caddyfile${NC}"
echo -e "${GREEN}=================================================================${NC}"
echo ""
