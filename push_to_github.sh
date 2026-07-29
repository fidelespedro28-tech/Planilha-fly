#!/bin/bash
echo "=========================================="
echo "  CRAZY STYLE WORKSPACE - GITHUB AUTO PUSH"
echo "=========================================="

git status

read -p "Cole a URL do seu repositório GitHub (ex: https://github.com/usuario/crazy-style-workspace.git): " repo

if [ -z "$repo" ]; then
    echo "URL inválida. Operação cancelada."
    exit 1
fi

echo "Configurando remote origin..."
git remote add origin $repo 2>/dev/null || git remote set-url origin $repo
git branch -M main

echo "Fazendo Push para o GitHub..."
git push -u origin main

echo "Push concluído com sucesso!"
