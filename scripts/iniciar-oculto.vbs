' Inicia o servidor do Painel do PC sem abrir janela.
' Usa o Node que vem com o instalador (runtime\node.exe) ou, se não houver, o Node do sistema.
' O log fica em server\data\log.txt
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
pasta = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
sh.CurrentDirectory = pasta

node = "node"
nodeLocal = pasta & "\runtime\node.exe"
If fso.FileExists(nodeLocal) Then
  node = """" & nodeLocal & """"
  ' Já está rodando? Então não abre outro.
  Set wmi = GetObject("winmgmts:\\.\root\cimv2")
  Set lista = wmi.ExecQuery("SELECT ProcessId, ExecutablePath FROM Win32_Process WHERE Name = 'node.exe'")
  For Each p In lista
    If LCase(p.ExecutablePath & "") = LCase(nodeLocal) Then WScript.Quit 0
  Next
End If

If Not fso.FolderExists(pasta & "\server\data") Then fso.CreateFolder(pasta & "\server\data")
' Aspas extras em volta de tudo: o cmd tira só esse par, e caminhos com espaço continuam funcionando.
sh.Run "cmd /c """ & node & " server\src\index.js > server\data\log.txt 2>&1""", 0, False
