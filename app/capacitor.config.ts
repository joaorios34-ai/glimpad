import type { CapacitorConfig } from '@capacitor/cli'

// App Android: a interface vai dentro do APK. A conexão com o PC é feita em código nativo
// (plugin ConexaoSegura), sempre criptografada: Tailscale (HTTPS) ou HTTPS da rede local com certificado fixado.
const config: CapacitorConfig = {
  appId: 'com.glimpad.app',
  appName: 'Glimpad',
  webDir: 'dist',
}

export default config
