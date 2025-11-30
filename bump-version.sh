#!/bin/sh

TYPE=${1:-patch}
FILE="package.json"
VERSION=$(grep '"version"' "$FILE" | head -1 | awk -F'"' '{print $4}')
IFS='.' read -r MAJOR MINOR PATCH <<EOF
$VERSION
EOF

case "$TYPE" in
  major) MAJOR=$((MAJOR+1)); MINOR=0; PATCH=0 ;;
  minor) MINOR=$((MINOR+1)); PATCH=0 ;;
  patch|*) PATCH=$((PATCH+1)) ;;
esac

NEW_VERSION="$MAJOR.$MINOR.$PATCH"
sed -i "s/\"version\": \".*\"/\"version\": \"$NEW_VERSION\"/" "$FILE"
echo "Versão atualizada para $NEW_VERSION"
