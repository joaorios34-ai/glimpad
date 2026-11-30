# Faz o Glimpad iniciar sozinho quando você entra no Windows.
# Uso: clique com o botão direito > "Executar com o PowerShell"
$pasta = Split-Path -Parent $MyInvocation.MyCommand.Path
$vbs = Join-Path $pasta 'iniciar-oculto.vbs'
$inicializar = [Environment]::GetFolderPath('Startup')
$atalho = Join-Path $inicializar 'Glimpad.lnk'

$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($atalho)
$lnk.TargetPath = 'wscript.exe'
$lnk.Arguments = '"' + $vbs + '"'
$lnk.WorkingDirectory = Split-Path -Parent $pasta
$lnk.Description = 'Glimpad (servidor)'
$lnk.Save()

Write-Host "Pronto! O Glimpad vai iniciar junto com o Windows." -ForegroundColor Green
Write-Host "Atalho criado em: $atalho"
$resposta = Read-Host "Quer iniciar o servidor agora? (s/n)"
if ($resposta -eq 's') { Start-Process wscript.exe -ArgumentList ('"' + $vbs + '"') }
