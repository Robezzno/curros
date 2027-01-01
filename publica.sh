#!/usr/bin/env bash
# Construye, prueba y sube public/ a la rama gh-pages (sin historial: las tarjetas son imágenes y engordarían el repo).
set -euo pipefail
cd "$(dirname "$0")"
python3 construye.py --tarjetas
python3 -m pytest -q tests
TMP="$(mktemp -d)"
trap 'rm -rf "${TMP:?}"' EXIT
cp -r public/. "${TMP}/"
git -C "${TMP}" init -q -b gh-pages
git -C "${TMP}" add -A
git -C "${TMP}" -c user.name=Robezzno -c user.email=robezzno@gmail.com commit -qm "Publicación $(date +%F)"
git -C "${TMP}" push -qf "https://github.com/Robezzno/curros.git" gh-pages
echo "Subido: https://robezzno.github.io/curros/"
