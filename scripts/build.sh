#!/usr/bin/env bash
# Construiește imaginea frontendului: scripts/build.sh 1.0.0
# Dacă există tagul Git frontend-v<versiune>, folosește codul din tag, altfel folderul curent.
set -euo pipefail

if [ $# -ne 1 ]; then
  echo "Folosire: scripts/build.sh <versiune>, de exemplu scripts/build.sh 1.0.0" >&2
  exit 1
fi

version=$1
image="frontend:$version"
tag="frontend-v$version"
cd "$(dirname "$0")/.."

if git rev-parse --quiet --verify "refs/tags/$tag" >/dev/null; then
  echo "Construiesc $image din tagul $tag"
  # autocrlf=false păstrează finalurile de linie Unix și pe Windows.
  git -c core.autocrlf=false archive "$tag:services/frontend" |
    docker build --build-arg APP_VERSION="$version" -t "$image" -
else
  echo "Construiesc $image din folderul curent (nu există tagul $tag)"
  docker build --build-arg APP_VERSION="$version" -t "$image" services/frontend
fi
