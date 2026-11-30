#!/usr/bin/env bash
# Gera o instalador do Windows (Glimpad-Instalador-<versão>.exe).
# Roda no Linux ou no GitHub Actions. Precisa de: node, npm, makensis (NSIS 3).
#   Ubuntu: sudo apt-get install nsis
set -euo pipefail

VERSAO_NODE="22.23.5"   # Node.js LTS que vai junto no instalador
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(cd "$AQUI/../.." && pwd)"
VERSAO="$(node -p "require('$RAIZ/package.json').version")"
ESTAGIO="$AQUI/estagio"
SAIDA="$RAIZ/dist/Glimpad-Instalador-$VERSAO.exe"

echo "==> Compilando o app"
(cd "$RAIZ" && npm ci --no-audit --no-fund && npm run build)

echo "==> Montando os arquivos"
rm -rf "$ESTAGIO" && mkdir -p "$ESTAGIO/server" "$ESTAGIO/app" "$ESTAGIO/runtime" "$ESTAGIO/scripts"
cp -r "$RAIZ/app/dist" "$ESTAGIO/app/dist"
cp -r "$RAIZ/server/src" "$RAIZ/server/helpers" "$RAIZ/server/package.json" "$ESTAGIO/server/"
cp "$RAIZ/scripts/iniciar-oculto.vbs" "$RAIZ/scripts/parar.ps1" "$ESTAGIO/scripts/"
cp "$RAIZ/config.exemplo.json" "$RAIZ/LICENSE" "$RAIZ/README.md" "$RAIZ/PRIVACIDADE.md" "$RAIZ/SECURITY.md" "$ESTAGIO/"
cp "$AQUI/icone.ico" "$ESTAGIO/"
# package.json mínimo na raiz ("type": "module" e versão)
node -e "const p=require('$RAIZ/package.json');require('fs').writeFileSync('$ESTAGIO/package.json',JSON.stringify({name:p.name,version:p.version,private:true,type:'module'},null,2))"

echo "==> Dependências do servidor (só as de produção)"
(cd "$ESTAGIO/server" && npm install --omit=dev --no-audit --no-fund --no-package-lock --ignore-scripts)

echo "==> Node.js $VERSAO_NODE para Windows"
TMP="$(mktemp -d)"
(cd "$TMP" && npm pack "node-win-x64@$VERSAO_NODE" --silent >/dev/null && tar xzf node-win-x64-*.tgz)
cp "$TMP/package/bin/node.exe" "$ESTAGIO/runtime/node.exe"
rm -rf "$TMP"
# Confere a assinatura digital da OpenJS Foundation, se a ferramenta existir.
if command -v osslsigncode >/dev/null; then
  VERIFICACAO="$(osslsigncode verify "$ESTAGIO/runtime/node.exe" 2>&1 || true)"
  # No Linux falta a raiz da Microsoft para validar a cadeia inteira; conferimos
  # quem assinou e se o conteúdo bate com o resumo assinado.
  ATUAL="$(grep -m1 "Current message digest" <<<"$VERIFICACAO" | awk -F: '{gsub(/ /,"",$2); print $2}')"
  CALCULADO="$(grep -m1 "Calculated message digest" <<<"$VERIFICACAO" | awk -F: '{gsub(/ /,"",$2); print $2}')"
  if ! grep -q "O=OpenJS Foundation" <<<"$VERIFICACAO" || [ -z "$ATUAL" ] || [ "$ATUAL" != "$CALCULADO" ]; then
    echo "node.exe sem a assinatura válida da OpenJS Foundation. Abortando."; exit 1
  fi
  echo "    assinatura da OpenJS Foundation conferida"
fi

echo "==> Gerando o instalador"
mkdir -p "$RAIZ/dist"
(cd "$AQUI" && makensis -V2 -DVERSAO="$VERSAO" -DSAIDA="$SAIDA" glimpad.nsi)
# Só o nome do arquivo no .sha256, para quem baixar conferir com "sha256sum -c".
(cd "$(dirname "$SAIDA")" && sha256sum "$(basename "$SAIDA")") | tee "$SAIDA.sha256"
echo "==> Pronto: $SAIDA"
