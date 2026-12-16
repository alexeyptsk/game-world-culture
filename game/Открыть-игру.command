#!/bin/bash
# «Жребий» v41 — время: полоса времени на выборах, окна ждут нажатия, таблица для учителя (17.12.2026, сделано с ИИ). Двойной щелчок: игра откроется в браузере.
# Окно Терминала не закрывать, пока играешь; закрыть окно — игра остановится.
cd "$(dirname "$0")" || exit 1
PORT=8740
while lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
echo ""
echo "  «Жребий» v41 открывается в браузере: http://localhost:$PORT/"
echo "  Не закрывай это окно, пока играешь. Закончила — просто закрой его."
echo ""
( sleep 1.5; open "http://localhost:$PORT/" ) &
exec python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1
