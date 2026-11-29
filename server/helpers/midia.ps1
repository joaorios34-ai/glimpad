# Helper do Painel do PC: lê o player do Windows (SMTC) e o volume, e recebe
# comandos pela entrada padrão. Escreve uma linha JSON por evento na saída.
# Roda escondido, iniciado pelo servidor Node. Precisa do Windows PowerShell 5.1.

$ErrorActionPreference = 'Stop'
# UTF-8 sem BOM (com BOM, a primeira linha chega quebrada no Node).
$utf8 = New-Object System.Text.UTF8Encoding $false
try { [Console]::OutputEncoding = $utf8 } catch { }
try { [Console]::InputEncoding = $utf8 } catch { }
$saida = New-Object System.IO.StreamWriter([Console]::OpenStandardOutput(), $utf8)
$saida.AutoFlush = $true
# [Console]::In.ReadLineAsync() trava esperando uma linha no PowerShell 5.1;
# um StreamReader próprio lê de verdade em segundo plano.
$entrada = New-Object System.IO.StreamReader([Console]::OpenStandardInput(), $utf8)

Add-Type -AssemblyName System.Runtime.WindowsRuntime

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
  int f(); int g(); int h(); int i();
  int SetMasterVolumeLevelScalar(float fLevel, Guid pguidEventContext);
  int j();
  int GetMasterVolumeLevelScalar(out float pfLevel);
  int k(); int l(); int m(); int n();
  int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, Guid pguidEventContext);
  int GetMute(out bool pbMute);
}
[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice {
  int Activate(ref Guid id, int clsCtx, int activationParams, out IAudioEndpointVolume aev);
}
[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator {
  int f();
  int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice endpoint);
}
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumeratorComObject { }

public class PainelAudio {
  static IAudioEndpointVolume Vol() {
    var enumerator = new MMDeviceEnumeratorComObject() as IMMDeviceEnumerator;
    IMMDevice dev = null;
    Marshal.ThrowExceptionForHR(enumerator.GetDefaultAudioEndpoint(0, 1, out dev));
    IAudioEndpointVolume epv = null;
    var epvid = typeof(IAudioEndpointVolume).GUID;
    Marshal.ThrowExceptionForHR(dev.Activate(ref epvid, 23, 0, out epv));
    return epv;
  }
  public static float Volume {
    get { float v = -1; Marshal.ThrowExceptionForHR(Vol().GetMasterVolumeLevelScalar(out v)); return v; }
    set { Marshal.ThrowExceptionForHR(Vol().SetMasterVolumeLevelScalar(value, Guid.Empty)); }
  }
  public static bool Mudo {
    get { bool m; Marshal.ThrowExceptionForHR(Vol().GetMute(out m)); return m; }
    set { Marshal.ThrowExceptionForHR(Vol().SetMute(value, Guid.Empty)); }
  }
}
'@

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await($operacao, [Type]$tipo) {
  $tarefa = $asTaskGeneric.MakeGenericMethod($tipo).Invoke($null, @($operacao))
  $tarefa.Wait(-1) | Out-Null
  $tarefa.Result
}

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IInputStream, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
$metodoAsStreamForRead = [System.IO.WindowsRuntimeStreamExtensions].GetMethod('AsStreamForRead', [Type[]]@([Windows.Storage.Streams.IInputStream]))

$gerenciador = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

function Emitir($objeto) {
  $saida.WriteLine(($objeto | ConvertTo-Json -Compress -Depth 4))
}

# Avisa o Node sobre erros, sem repetir a mesma mensagem toda hora.
$errosAvisados = @{}
function AvisarErro($onde, $erro) {
  $msg = "${onde}: $($erro.Exception.Message)"
  if (-not $errosAvisados.ContainsKey($msg)) {
    $errosAvisados[$msg] = $true
    Emitir @{ tipo = 'erro'; mensagem = $msg }
  }
}

function LerCapa($propriedades) {
  try {
    if ($null -eq $propriedades.Thumbnail) { AvisarErro 'capa' ([pscustomobject]@{ Exception = [pscustomobject]@{ Message = 'o player não mandou capa' } }); return $null }
    $fluxoWinRt = Await ($propriedades.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
    # O PowerShell não sabe converter o objeto do Windows (__ComObject) para o
    # tipo que o AsStreamForRead pede. Chamando por reflexão, quem converte é o
    # próprio .NET, que consegue. Ler como Stream também dispensa saber o tamanho
    # (o Chrome informa 0 bytes).
    $fluxo = $metodoAsStreamForRead.Invoke($null, @($fluxoWinRt))
    $memoria = New-Object System.IO.MemoryStream
    $fluxo.CopyTo($memoria)
    $fluxo.Dispose()
    $bytes = $memoria.ToArray()
    if ($bytes.Length -eq 0) {
      AvisarErro 'capa' ([pscustomobject]@{ Exception = [pscustomobject]@{ Message = 'o player mandou uma imagem vazia' } })
      return $null
    }
    $tipo = $fluxoWinRt.ContentType
    if ([string]::IsNullOrEmpty($tipo)) { $tipo = 'image/jpeg' }
    return "data:$tipo;base64," + [Convert]::ToBase64String($bytes)
  } catch { AvisarErro 'capa' $_; return $null }
}

Emitir @{ tipo = 'pronto' }
# Escolhe o player: primeiro o que está tocando, depois o "atual" do Windows.
function SessaoAtiva() {
  $sessoes = @($gerenciador.GetSessions())
  foreach ($s in $sessoes) {
    try { if ([int]$s.GetPlaybackInfo().PlaybackStatus -eq 4) { return $s } } catch { }
  }
  $atual = $gerenciador.GetCurrentSession()
  if ($atual) { return $atual }
  if ($sessoes.Count -gt 0) { return $sessoes[0] }
  return $null
}

$ultimaChaveFaixa = ''
$ultimaTentativaCapa = [DateTime]::Now
$ultimaCapa = $null
$ultimoEstado = ''
$ultimoAudio = ''
$leitura = $entrada.ReadLineAsync()

while ($true) {
  # 1) Comandos vindos do Node
  while ($leitura.IsCompleted) {
    $linha = $leitura.Result
    if ($null -eq $linha) { exit 0 }
    $partes = $linha.Trim().Split(' ')
    try {
      $sessao = SessaoAtiva
      switch ($partes[0]) {
        'tocar-pausar' { if ($sessao) { Await ($sessao.TryTogglePlayPauseAsync()) ([bool]) | Out-Null } }
        'proxima'      { if ($sessao) { Await ($sessao.TrySkipNextAsync()) ([bool]) | Out-Null } }
        'anterior'     { if ($sessao) { Await ($sessao.TrySkipPreviousAsync()) ([bool]) | Out-Null } }
        'aleatorio'    { if ($sessao) { $atual = $sessao.GetPlaybackInfo().IsShuffleActive; Await ($sessao.TryChangeShuffleActiveAsync(-not $atual)) ([bool]) | Out-Null } }
        'repetir'      {
          if ($sessao) {
            $modo = [int]$sessao.GetPlaybackInfo().AutoRepeatMode
            $proximo = [Windows.Media.MediaPlaybackAutoRepeatMode](($modo + 1) % 3)
            Await ($sessao.TryChangeAutoRepeatModeAsync($proximo)) ([bool]) | Out-Null
          }
        }
        'volume' {
          # Cuidado: [Math]::Min(1, 0.45) no PowerShell escolhe a versão de inteiros
          # e arredonda para 0 ou 1. Por isso tudo aqui é [double].
          $valor = [double]::Parse($partes[1], [Globalization.CultureInfo]::InvariantCulture)
          if ($valor -lt 0.0) { $valor = 0.0 }
          if ($valor -gt 1.0) { $valor = 1.0 }
          [PainelAudio]::Volume = [single]$valor
        }
        'mudo'   { [PainelAudio]::Mudo = -not [PainelAudio]::Mudo }
      }
    } catch { AvisarErro "comando $($partes[0])" $_ }
    $leitura = $entrada.ReadLineAsync()
  }

  # 2) Estado do player
  try {
    $sessao = SessaoAtiva
    if ($null -eq $sessao) {
      if ($ultimoEstado -ne 'nada') { Emitir @{ tipo = 'midia'; ativo = $false }; $ultimoEstado = 'nada'; $ultimaChaveFaixa = '' }
    } else {
      $props = Await ($sessao.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
      $info = $sessao.GetPlaybackInfo()
      $linhaDoTempo = $sessao.GetTimelineProperties()
      $chave = "$($props.Title)|$($props.Artist)|$($sessao.SourceAppUserModelId)"
      $mandarCapa = $false
      if ($chave -ne $ultimaChaveFaixa) {
        $ultimaCapa = LerCapa $props; $ultimaChaveFaixa = $chave; $mandarCapa = $true; $ultimaTentativaCapa = [DateTime]::Now
      } elseif ($null -eq $ultimaCapa -and ([DateTime]::Now - $ultimaTentativaCapa).TotalSeconds -gt 5) {
        # O navegador às vezes manda a capa um pouco depois do título.
        $ultimaTentativaCapa = [DateTime]::Now
        $ultimaCapa = LerCapa $props
        if ($null -ne $ultimaCapa) { $mandarCapa = $true }
      }
      $tocando = ([int]$info.PlaybackStatus -eq 4)
      $posicao = $linhaDoTempo.Position.TotalSeconds
      if ($tocando) { $posicao += ([DateTimeOffset]::Now - $linhaDoTempo.LastUpdatedTime).TotalSeconds }
      $duracao = ($linhaDoTempo.EndTime - $linhaDoTempo.StartTime).TotalSeconds
      $estado = @{
        tipo = 'midia'; ativo = $true
        titulo = $props.Title; artista = $props.Artist; album = $props.AlbumTitle
        app = $sessao.SourceAppUserModelId
        tocando = $tocando
        aleatorio = [bool]$info.IsShuffleActive
        repetir = [int]$info.AutoRepeatMode
        posicao = [Math]::Round([Math]::Max([double]0, [Math]::Min([double]$posicao, [Math]::Max([double]$duracao, [double]0))), 1)
        duracao = [Math]::Round([Math]::Max([double]$duracao, [double]0), 1)
      }
      if ($mandarCapa) { $estado.capa = $ultimaCapa }
      Emitir $estado
      $ultimoEstado = 'ativo'
    }
  } catch { AvisarErro 'player' $_ }

  # 3) Volume
  try {
    $audio = @{ tipo = 'audio'; volume = [Math]::Round([PainelAudio]::Volume * 100); mudo = [PainelAudio]::Mudo }
    $chaveAudio = "$($audio.volume)|$($audio.mudo)"
    if ($chaveAudio -ne $ultimoAudio) { Emitir $audio; $ultimoAudio = $chaveAudio }
  } catch { AvisarErro 'volume' $_ }

  Start-Sleep -Milliseconds 400
}
