# Lista os dispositivos Bluetooth pareados, dizendo se estão conectados agora
# e a bateria (quando o aparelho informa). Saída: um JSON numa linha.
$ErrorActionPreference = 'SilentlyContinue'
$utf8 = New-Object System.Text.UTF8Encoding $false
$saida = New-Object System.IO.StreamWriter([Console]::OpenStandardOutput(), $utf8)

$CHAVE_CONECTADO = '{83DA6326-97A6-4088-9453-A1923F573B29} 15'
$CHAVE_BATERIA = '{104EA319-6EE2-4701-BD47-8DDBF425BBE5} 2'

# Só os aparelhos em si (BTHENUM\DEV_ = clássico, BTHLE\DEV_ = Bluetooth LE),
# não os "serviços" que o Windows cria para cada um.
$aparelhos = Get-PnpDevice -Class Bluetooth | Where-Object {
  $_.InstanceId -match '^(BTHENUM|BTHLE)\\DEV_' -and $_.FriendlyName
}

$lista = @()
foreach ($a in $aparelhos) {
  $conectado = $null
  $bateria = $null
  $p = Get-PnpDeviceProperty -InstanceId $a.InstanceId -KeyName $CHAVE_CONECTADO
  if ($p -and $null -ne $p.Data) { $conectado = [bool]$p.Data }
  $b = Get-PnpDeviceProperty -InstanceId $a.InstanceId -KeyName $CHAVE_BATERIA
  if ($b -and $null -ne $b.Data) { $bateria = [int]$b.Data }
  $lista += [pscustomobject]@{ nome = $a.FriendlyName; conectado = $conectado; bateria = $bateria }
}

# O mesmo aparelho pode aparecer duas vezes (clássico + LE): junta pelo nome.
$unicos = $lista | Group-Object nome | ForEach-Object {
  $g = $_.Group
  [pscustomobject]@{
    nome = $_.Name
    conectado = [bool]($g | Where-Object { $_.conectado -eq $true })
    bateria = ($g | Where-Object { $null -ne $_.bateria } | Select-Object -First 1).bateria
  }
}

$saida.WriteLine((ConvertTo-Json -InputObject @($unicos) -Compress))
$saida.Flush()
