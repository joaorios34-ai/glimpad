# Desfaz o instalar-inicializacao.ps1 e para o servidor.
# Remove também o atalho antigo, de quando o projeto se chamava "Painel do PC".
$pastaInicializar = [Environment]::GetFolderPath('Startup')
foreach ($nome in 'Glimpad.lnk', 'Painel do PC.lnk') {
  $atalho = Join-Path $pastaInicializar $nome
  if (Test-Path $atalho) { Remove-Item $atalho; Write-Host "Inicialização automática removida ($nome)." -ForegroundColor Yellow }
}
Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.CommandLine -like '*server\src\index.js*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force; Write-Host "Servidor parado (PID $($_.ProcessId))." }
