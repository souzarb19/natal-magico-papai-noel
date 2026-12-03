#!/usr/bin/env bash
set -e

echo "========================================================"
echo "  NATAL MAGICO 2026 - Videos Personalizados Papai Noel"
echo "========================================================"

if [ ! -d "node_modules" ]; then
  echo "Instalando dependencias pela primeira vez..."
  npm install
fi

echo "Iniciando servidor local (acessivel em qualquer navegador)..."
npm run dev -- --host --open
