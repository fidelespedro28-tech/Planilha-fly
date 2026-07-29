Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  CRAZY STYLE WORKSPACE - GITHUB AUTO PUSH" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

git status

$repo = Read-Host "`nCole a URL do seu repositório GitHub (ex: https://github.com/usuario/crazy-style-workspace.git)"

if ([string]::IsNullOrWhiteSpace($repo)) {
    Write-Host "URL inválida. Operação cancelada." -ForegroundColor Red
    exit
}

Write-Host "`nConfigurando remote origin..." -ForegroundColor Yellow
git remote add origin $repo 2>$null
if ($LASTEXITCODE -ne 0) {
    git remote set-url origin $repo
}

git branch -M main

Write-Host "`nFazendo Push para o GitHub..." -ForegroundColor Green
git push -u origin main

Write-Host "`nPush concluído com sucesso!" -ForegroundColor Cyan
