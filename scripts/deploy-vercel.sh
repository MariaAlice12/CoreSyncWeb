#!/usr/bin/env bash
# Atualiza o front no Vercel com a API rodando no PC (docker compose do CoreSync).
# O Vercel repassa /backend/* para o túnel Cloudflare, cuja URL muda a cada
# reinício. Este script pega a URL atual do túnel, grava no vercel.json, faz
# commit e push na main; o push dispara o deploy no Vercel (projeto ligado ao
# GitHub, com VITE_API_URL=/backend nas variáveis do projeto).
#
# Uso: ./scripts/deploy-vercel.sh   (com o docker compose do CoreSync no ar)
set -euo pipefail
cd "$(dirname "$0")/.."
API_DIR="${API_DIR:-../CoreSync}"

# URLs do túnel no log, da mais recente para a mais antiga. Com o container
# reiniciado (não recriado) o log guarda túneis antigos, e uma linha corrompida
# no arquivo de log (desligamento sem parar o Docker) faz a leitura que passa
# por ela parar ali — até com --tail grande. Por isso lê fins de log de vários
# tamanhos, começando pelos menores, e testa cada URL antes de usar.
tunnel_urls() {
  local n
  for n in $(seq 5 5 60) 200 all; do
    docker compose --project-directory "$API_DIR" logs --no-log-prefix --tail "$n" tunnel 2>/dev/null \
      | grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' | grep -v '^https://api\.' | tac
  done | awk '!seen[$0]++'
}

# Só aceita a URL que responde de verdade em /backend/ (o túnel novo pode levar
# alguns segundos para ficar acessível depois do start).
TUNNEL_URL=""
for _ in $(seq 12); do
  for url in $(tunnel_urls); do
    code=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$url/backend/" || true)
    if [ "$code" != "000" ] && [ "$code" -lt 500 ]; then TUNNEL_URL=$url; break 2; fi
  done
  sleep 5
done
if [ -z "$TUNNEL_URL" ]; then
  echo "Nenhum túnel respondendo. Suba a API: (cd $API_DIR && ./scripts/start.sh)" >&2
  exit 1
fi
echo "Túnel: $TUNNEL_URL"

if [ "$(git branch --show-current)" != "main" ]; then
  echo "Rode na branch main (o Vercel publica em produção a partir dela)." >&2
  exit 1
fi

sed -i -E "s#https://[a-z0-9-]+\.trycloudflare\.com#$TUNNEL_URL#g" vercel.json

if git diff --quiet -- vercel.json; then
  echo "vercel.json já aponta para esse túnel; nada a publicar."
  exit 0
fi

# Commit só do vercel.json, mesmo que haja outras mudanças no working tree
git commit -q -m "chore(deploy): atualiza URL do túnel no vercel.json" -- vercel.json
git pull -q --rebase --autostash origin main
git push -q origin main
echo "Push feito; o Vercel vai publicar em ~1 min: https://coresync-web-orcin.vercel.app"
echo "Confira: curl -s -o /dev/null -w '%{http_code}\n' https://coresync-web-orcin.vercel.app/backend/"
