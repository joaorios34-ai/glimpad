; Instalador do Glimpad (NSIS 3).
; Gerado por scripts/instalador/construir.sh, que monta a pasta "estagio" antes.
; Instala só para o usuário atual: não pede senha de administrador.

Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!ifndef VERSAO
  !define VERSAO "1.0.0"
!endif
!define NOME "Glimpad"
!define CHAVE_DESINSTALAR "Software\Microsoft\Windows\CurrentVersion\Uninstall\Glimpad"
!define PORTA "3000"

; Instalação antiga, de quando o projeto se chamava "Painel do PC".
; CHAVE_ANTIGA e PASTA_ANTIGA podem ser trocadas no build (-D) para testar a
; migração com uma instalação antiga de mentira, sem tocar na de verdade.
!define NOME_ANTIGO "Painel do PC"
!ifndef CHAVE_ANTIGA
  !define CHAVE_ANTIGA "Software\Microsoft\Windows\CurrentVersion\Uninstall\PainelDoPC"
!endif
!ifndef PASTA_ANTIGA
  !define PASTA_ANTIGA "$LOCALAPPDATA\Programs\PainelDoPC"
!endif

Name "${NOME}"
OutFile "${SAIDA}"
InstallDir "$LOCALAPPDATA\Programs\Glimpad"
InstallDirRegKey HKCU "${CHAVE_DESINSTALAR}" "InstallLocation"
BrandingText "${NOME} ${VERSAO}"

VIProductVersion "${VERSAO}.0"
VIAddVersionKey "ProductName" "${NOME}"
VIAddVersionKey "FileDescription" "Instalador do ${NOME}"
VIAddVersionKey "FileVersion" "${VERSAO}"
VIAddVersionKey "ProductVersion" "${VERSAO}"
VIAddVersionKey "LegalCopyright" "MIT"

!include "MUI2.nsh"
!include "FileFunc.nsh"

!define MUI_ICON "icone.ico"
!define MUI_UNICON "icone.ico"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_SMALLDESC

!define MUI_WELCOMEPAGE_TITLE "Instalar o ${NOME}"
!define MUI_WELCOMEPAGE_TEXT "Controle e acompanhe este PC pelo celular: música, volume, uso de CPU e GPU, atalhos e mais.$\r$\n$\r$\nTudo roda neste computador. Não há conta, servidor externo nem telemetria.$\r$\n$\r$\nO Node.js já vem junto; não precisa instalar mais nada."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "estagio\LICENSE"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "Pronto!"
!define MUI_FINISHPAGE_TEXT "O ${NOME} foi instalado.$\r$\n$\r$\nNa página que vai abrir aparece o código para parear o celular. No celular, abra o endereço do PC (pelo Tailscale ou pelo IP do PC no Wi-Fi) e digite o código.$\r$\n$\r$\nSe o Windows perguntar sobre o Firewall, permita em redes privadas."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Iniciar o ${NOME} e abrir a página de pareamento"
!define MUI_FINISHPAGE_RUN_FUNCTION IniciarEAbrir
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\PRIVACIDADE.md"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Ler a política de privacidade"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "PortugueseBR"

; ---------------------------------------------------------------------------

!macro PararServidor
  IfFileExists "$INSTDIR\scripts\parar.ps1" 0 +3
    nsExec::Exec 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$INSTDIR\scripts\parar.ps1"'
    Pop $0
!macroend

; Traz a configuração e os aparelhos pareados da instalação "Painel do PC" e
; remove a antiga. Só apaga a pasta antiga depois de confirmar que a cópia chegou.
Function MigrarDoPainelDoPC
  ReadRegStr $R0 HKCU "${CHAVE_ANTIGA}" "InstallLocation"
  StrCmp $R0 "" 0 +2
    StrCpy $R0 "${PASTA_ANTIGA}"
  StrCmp $R0 $INSTDIR fim
  IfFileExists "$R0\*.*" 0 fim

  DetailPrint "Encontrei o ${NOME_ANTIGO} em $R0. Trazendo as suas configurações."
  IfFileExists "$R0\scripts\parar.ps1" 0 +3
    nsExec::Exec 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$R0\scripts\parar.ps1"'
    Pop $0
  Sleep 800

  CreateDirectory "$INSTDIR\server"
  ; Não sobrescreve nada que já exista na pasta nova.
  IfFileExists "$INSTDIR\config.json" +3 0
    IfFileExists "$R0\config.json" 0 +2
      CopyFiles /SILENT "$R0\config.json" "$INSTDIR\config.json"
  IfFileExists "$INSTDIR\config.json.bak" +3 0
    IfFileExists "$R0\config.json.bak" 0 +2
      CopyFiles /SILENT "$R0\config.json.bak" "$INSTDIR\config.json.bak"
  IfFileExists "$INSTDIR\server\data\*.*" +3 0
    IfFileExists "$R0\server\data\*.*" 0 +2
      CopyFiles /SILENT "$R0\server\data" "$INSTDIR\server"

  ; Confere a cópia antes de apagar qualquer coisa da pasta antiga.
  IfFileExists "$R0\config.json" 0 +2
    IfFileExists "$INSTDIR\config.json" 0 falhou
  IfFileExists "$R0\server\data\dispositivos.json" 0 +2
    IfFileExists "$INSTDIR\server\data\dispositivos.json" 0 falhou

  Delete "$SMSTARTUP\${NOME_ANTIGO}.lnk"
  Delete "$DESKTOP\${NOME_ANTIGO} - Administração.url"
  RMDir /r "$SMPROGRAMS\${NOME_ANTIGO}"
  DeleteRegKey HKCU "${CHAVE_ANTIGA}"
  RMDir /r "$R0"
  DetailPrint "Configurações e aparelhos pareados trazidos. A pasta antiga foi removida."
  Goto fim

  falhou:
    DetailPrint "Não consegui copiar tudo do ${NOME_ANTIGO}. A pasta antiga ficou intacta em $R0."
    MessageBox MB_OK|MB_ICONEXCLAMATION "Não consegui trazer todas as configurações do ${NOME_ANTIGO}.$\r$\n$\r$\nNada foi apagado: a instalação antiga continua em$\r$\n$R0" /SD IDOK
  fim:
FunctionEnd

Section "${NOME}" SecPrincipal
  SectionIn RO
  SetOutPath "$INSTDIR"

  ; Atualização: para o servidor antigo antes de trocar os arquivos.
  !insertmacro PararServidor
  Sleep 800

  ; Vindo do "Painel do PC": traz configuração e aparelhos antes de instalar.
  Call MigrarDoPainelDoPC

  ; Remove só o código antigo. config.json e server\data (aparelhos) ficam.
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\server\src"
  RMDir /r "$INSTDIR\server\helpers"
  RMDir /r "$INSTDIR\server\node_modules"
  RMDir /r "$INSTDIR\runtime"

  File /r "estagio\*.*"

  ; Menu Iniciar
  CreateDirectory "$SMPROGRAMS\${NOME}"
  CreateShortcut "$SMPROGRAMS\${NOME}\Iniciar o ${NOME}.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\scripts\iniciar-oculto.vbs"' "$INSTDIR\icone.ico"
  CreateShortcut "$SMPROGRAMS\${NOME}\Parar o ${NOME}.lnk" "powershell.exe" '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "$INSTDIR\scripts\parar.ps1"' "$INSTDIR\icone.ico"
  WriteINIStr "$SMPROGRAMS\${NOME}\Administração.url" "InternetShortcut" "URL" "http://localhost:${PORTA}/admin"
  WriteINIStr "$SMPROGRAMS\${NOME}\Parear celular.url" "InternetShortcut" "URL" "http://localhost:${PORTA}/parear"
  CreateShortcut "$SMPROGRAMS\${NOME}\Pasta de logs.lnk" "$INSTDIR\server\data"
  CreateShortcut "$SMPROGRAMS\${NOME}\Desinstalar.lnk" "$INSTDIR\Desinstalar.exe"
  CreateDirectory "$INSTDIR\server\data"

  ; Desinstalador e entrada em "Aplicativos instalados"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "${CHAVE_DESINSTALAR}" "DisplayName" "${NOME}"
  WriteRegStr HKCU "${CHAVE_DESINSTALAR}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${CHAVE_DESINSTALAR}" "Publisher" "Glimpad (código aberto)"
  WriteRegStr HKCU "${CHAVE_DESINSTALAR}" "DisplayIcon" "$INSTDIR\icone.ico"
  WriteRegStr HKCU "${CHAVE_DESINSTALAR}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CHAVE_DESINSTALAR}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${CHAVE_DESINSTALAR}" "NoModify" 1
  WriteRegDWORD HKCU "${CHAVE_DESINSTALAR}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${CHAVE_DESINSTALAR}" "EstimatedSize" $0
SectionEnd

Section "Iniciar junto com o Windows" SecInicializar
  CreateShortcut "$SMSTARTUP\${NOME}.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\scripts\iniciar-oculto.vbs"' "$INSTDIR\icone.ico"
SectionEnd

Section /o "Atalho de Administração na área de trabalho" SecAreaDeTrabalho
  WriteINIStr "$DESKTOP\${NOME} - Administração.url" "InternetShortcut" "URL" "http://localhost:${PORTA}/admin"
  WriteINIStr "$DESKTOP\${NOME} - Administração.url" "InternetShortcut" "IconFile" "$INSTDIR\icone.ico"
  WriteINIStr "$DESKTOP\${NOME} - Administração.url" "InternetShortcut" "IconIndex" "0"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecPrincipal} "O servidor, o app do celular e o Node.js."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecInicializar} "Liga o painel sozinho quando você entra no Windows, sem abrir janela."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecAreaDeTrabalho} "Atalho para editar atalhos, cores e opções."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Function IniciarEAbrir
  Exec '"$SYSDIR\wscript.exe" "$INSTDIR\scripts\iniciar-oculto.vbs"'
  Sleep 3000
  ExecShell "open" "http://localhost:${PORTA}/parear"
FunctionEnd

; ---------------------------------------------------------------------------

Section "Uninstall"
  !insertmacro PararServidor
  Sleep 800

  Delete "$SMSTARTUP\${NOME}.lnk"
  Delete "$DESKTOP\${NOME} - Administração.url"
  RMDir /r "$SMPROGRAMS\${NOME}"

  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\server\src"
  RMDir /r "$INSTDIR\server\helpers"
  RMDir /r "$INSTDIR\server\node_modules"
  RMDir /r "$INSTDIR\runtime"
  RMDir /r "$INSTDIR\scripts"
  Delete "$INSTDIR\server\package.json"
  Delete "$INSTDIR\*.md"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\package.json"
  Delete "$INSTDIR\config.exemplo.json"
  Delete "$INSTDIR\icone.ico"

  MessageBox MB_YESNO|MB_ICONQUESTION "Apagar também as suas configurações e os aparelhos pareados?$\r$\n$\r$\nEscolha Não se pretende instalar de novo." /SD IDNO IDNO manter
    RMDir /r "$INSTDIR\server\data"
    Delete "$INSTDIR\config.json"
    Delete "$INSTDIR\config.json.bak"
  manter:

  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR\server"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${CHAVE_DESINSTALAR}"
SectionEnd
