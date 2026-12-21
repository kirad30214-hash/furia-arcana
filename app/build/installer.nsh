; Libera o multiplayer no Firewall do Windows durante a instalação,
; para o jogador não precisar clicar em "Permitir" na primeira vez.
; Só a porta do jogo (TCP 47820-47824) e só para o executável do jogo.

!macro customInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="Furia Arcana (multiplayer)"'
  Pop $0
  nsExec::Exec 'netsh advfirewall firewall add rule name="Furia Arcana (multiplayer)" dir=in action=allow program="$INSTDIR\${APP_EXECUTABLE_FILENAME}" protocol=TCP localport=47820-47824 profile=any enable=yes'
  Pop $0
!macroend

!macro customUnInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="Furia Arcana (multiplayer)"'
  Pop $0
!macroend
