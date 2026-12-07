#!/usr/bin/env bash
# Build with the GitHub Pages base path and push dist/ to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO_URL=$(git remote get-url origin)
REPO_NAME=$(basename -s .git "$REPO_URL")
BASE_PATH="/$REPO_NAME/" npm run build
touch dist/.nojekyll
cp dist/index.html dist/404.html
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="Hamza Tanveer" -c user.email="90319558+ht-eml@users.noreply.github.com" commit -qm "deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git -c credential.helper='!gh auth git-credential' push -f "$REPO_URL" gh-pages
rm -rf .git
echo "Deployed → https://ht-eml.github.io/$REPO_NAME/"
