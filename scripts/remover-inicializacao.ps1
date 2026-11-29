# Desfaz o instalar-inicializacao.ps1 e para o servidor.
$atalho = Join-Path ([Environment]::GetFolderPath('Startup')) 'Painel do PC.lnk'
if (Test-Path $atalho) { Remove-Item $atalho; Write-Host 'Inicialização automática removida.' -ForegroundColor Yellow }
Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.CommandLine -like '*server\src\index.js*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force; Write-Host "Servidor parado (PID $($_.ProcessId))." }
