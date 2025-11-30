#!/bin/sh

set -e

# ==== Versão =============================
if [ "$1" = "patch" ] || [ "$1" = "minor" ] || [ "$1" = "major" ]; then
  echo "[0/4] Incrementando versão ($1) no package.json"
  ./bump-version.sh $1
  TAG=$(node -p "require('./package.json').version")
else
  TAG=${1:-latest}
fi

IMAGE_NAME="brelopes/bruno-bot:$TAG"

# ==== Docker login =======================
echo "[1/4] Verificando login no Docker Hub..."
if ! docker info 2>/dev/null | grep -q 'Username:'; then
  docker login
else
  echo "Já logado."
fi

# ==== Build app ===========================
echo "[2/4] Buildando app localmente (npm run build)"
npm run build

# ==== BuildX ==============================
echo "[3/4] Buildando imagem ARM64 e enviando: $IMAGE_NAME"
docker buildx build \
  --platform linux/arm64 \
  -t $IMAGE_NAME \
  --push \
  .

# ==== Final ==============================
echo "[4/4] Deploy concluído!"
echo "Imagem disponível em: docker.io/$IMAGE_NAME"
