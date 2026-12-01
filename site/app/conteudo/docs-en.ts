// Documentation in English. Same facts as docs-pt.ts. The Windows and app labels stay in Portuguese
// where the app itself only exists in Portuguese, with the English meaning next to them.
import type { Artigo } from "./docs-pt";

export const docsEn: Record<string, Artigo> = {
  instalar: {
    resumo: "A single installer for Windows 10 or 11. It brings everything it needs and doesn't ask for an administrator password.",
    md: `## Download and open
1. Download the installer from the [download page](/en/download).
2. Open the file. If the browser or Windows warn that they don't know the program, the download page shows what to do for each warning.
3. Choose whether Glimpad should **start with Windows** (recommended) and finish.

## What the installer creates
- In the Start menu, a **Glimpad** folder with: **Iniciar o Glimpad** (start), **Parar o Glimpad** (stop), **Administração** (admin), **Parear celular** (pair phone), **Pasta de logs** (logs folder) and **Desinstalar** (uninstall).
- It installs in \`%LOCALAPPDATA%\\Programs\\Glimpad\`, for your user only.

## The first time
Windows asks whether Node.js (Glimpad's engine) may use the network. Check **Private networks** and click **Allow access**. Without that, the phone can't connect.

## Update
Run the new installer over the old one. Settings and paired devices are kept. People who had **Painel do PC** (the old name) can also install over it: the installer moves everything to the new folder and only then removes the old one.`,
  },
  parear: {
    resumo: "Pairing introduces your phone to the PC once. After that, the panel opens right away, with no code and no password.",
    definicao: { rotulo: "What happens behind the scenes", texto: "The PC gives the phone a key that only it recognizes and stores just a fingerprint of it (hash), not the key itself. Nothing goes through a server of ours." },
    md: `## With the QR code (easiest)
1. On the PC, open the **Parear celular** (pair phone) shortcut from the Start menu. A QR code and a 6-digit code show up.
2. Point the iPhone camera at the QR code and tap the prompt. The panel opens in Safari already paired.
3. To use it as an app, with an icon and full screen, see [Add to iPhone Home Screen](/en/docs/virar-app).

## Without the camera: with the code
1. On the iPhone, open in Safari the address shown under the QR code. On the local network it looks like \`http://PC-IP:3000\`; with Tailscale it ends in \`.ts.net\`.
2. Type the 6-digit code. It lasts **5 minutes** and works **only once**.

## See and remove devices
The same page lists paired devices with the date they were last used. Removing a device disconnects it right away; to come back, just pair again.`,
  },
  android: {
    resumo: "On Android, Glimpad is its own app. It always talks to the PC over an encrypted connection, through your home Wi-Fi or Tailscale.",
    md: `## What you need
- Android 8 or newer.
- Glimpad 1.0.8 or newer on the PC. Version 1.0.8 opens the encrypted Wi-Fi connection.
- The phone on the same Wi-Fi as the PC. To use it away from home, Tailscale on the phone and the PC.

## Download and install
1. On the phone, open the [download page](/en/download#android) and tap **Download the Android app**.
2. Open the downloaded file. Android warns that the browser can't install apps: tap **Settings**, turn on **Allow from this source** and go back.
3. Tap **Install**. If Play Protect asks, tap **More details** and **Install anyway**. The app isn't on the Play Store, but the code is open.

After installing, you can turn **Allow from this source** off again in the browser settings.

## Pair with the QR code
1. On the PC, open the **Parear celular** (pair phone) shortcut from the Start menu.
2. In the app, tap **Ler o QR code** (scan the QR code) and point it at the PC screen.
3. The first time, Android asks for the camera: tap **Allow**. The code is read on the phone itself, and no image leaves the device.

The QR code carries the PC address, the 6-digit code and the PC's **certificate fingerprint**. With it, the app only talks to your PC.

## Away from home, through Tailscale
Paired by QR, the app connects over your home Wi-Fi. To use it away from home, pair by typing the PC's Tailscale address, ending in \`.ts.net\`, and the code.

## Screen on and sideways
With the app open, the screen doesn't turn off. The panel always shows in landscape, like on iPhone.`,
  },
  "virar-app": {
    resumo: "On iPhone, the panel becomes a real app: an icon on the Home Screen and full screen, without Safari's bar.",
    md: `## Add to Home Screen
1. Open the panel in **Safari** (it has to be Safari).
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the new icon. The pairing done in Safari still works.

## Screen always on
With the panel open, the phone screen doesn't turn off by itself. So the screen doesn't burn in, the content shifts a few pixels now and then and dims after a few idle minutes (see [Night mode and screen saver](/en/docs/modo-noturno)).

## Lying next to the monitor
The panel always shows in landscape, even with the phone upright, to match a phone lying on the desk. You can change that on the [admin page](/en/docs/administracao).`,
  },
  "quatro-telas": {
    resumo: "The panel has four screens, switched from the top bar.",
    md: `## Home
The time, the music playing, temperatures and the row of favorite shortcuts (up to 6).

## Apps & Sites
The programs, folders and sites you chose on the PC, with icon and color, in two columns: apps and sites.

## PC
CPU, GPU, RAM and disk usage and temperature, Wi-Fi and Bluetooth devices. It also has **Lock**, **Sleep** and **Shut down**; sleep and shut down ask for a second tap to confirm.

## Music
Cover, controls and volume for any music app that shows up in the Windows media controls.`,
  },
  atalhos: {
    resumo: "Shortcuts open programs, folders or sites on the PC with one tap. What each one does is always decided by the PC.",
    md: `## Create and edit
On the [admin page](/en/docs/administracao) you add, edit, reorder (by dragging) and remove shortcuts, with a preview of the icon and color. When you save, the phone updates right away.

## Types
- **App:** a program or a folder on the PC.
- **Site:** an address. It can open on the PC (default) or in Safari on the phone itself.

## On the Home screen
Check **No início** (on Home) for the shortcut to also show in the Home screen row (up to 6).

## Why it's safe
The phone only sends the shortcut's identifier. The program or address that opens always comes from the settings stored on the PC.`,
  },
  musica: {
    resumo: "It works with any app that shows up in the Windows media controls: Spotify, the browser, Media Player and others.",
    md: `## What shows up
Cover, song and artist name, time, play and pause, previous and next, and the Windows volume.

## High-resolution cover (optional)
By default the cover comes from Windows itself. If you turn on the high-resolution cover option, the PC sends the song and artist name to the public iTunes search (Apple) to download a bigger cover. It comes **off** and is explained in the [privacy page](/en/privacidade).

## If it doesn't show up
Cover, shuffle and repeat depend on what each app reports to Windows. See also [Common problems](/en/docs/problemas).`,
  },
  "modo-noturno": {
    resumo: "The panel stays on all day without burning in the screen or lighting up the room at night.",
    md: `## Night mode
At a chosen time (by default from 23:00 to 07:00), the panel dims.

## Screen saver
- **Shift pixels:** the content moves a few pixels now and then, so the screen doesn't burn in.
- **Dim after a few idle minutes:** by default, 5 minutes. One tap wakes it up.

Both options are on the [admin page](/en/docs/administracao).`,
  },
  administracao: {
    resumo: "Everything in the panel is adjusted on a page that only opens on the PC itself.",
    md: `## Open it
From the Start menu, open **Glimpad > Administração**. It only opens on the PC itself, never from the phone or another device on the network.

## What you can change
- Shortcuts: add, edit, reorder and remove, with icon and color.
- Night mode, screen saver and panel orientation.
- Privacy: high-resolution cover and detailed logging.
- Connection: port and access mode (local network or Tailscale).

## Save and restart
When you save, the phone updates right away, and the previous settings are kept as a copy. Changing the port or access mode needs a restart: the **Reiniciar servidor** (restart server) button does it without a terminal.`,
  },
  "config-json": {
    resumo: "Everything the admin page changes lives in config.json, which you can also edit by hand.",
    md: `## Where it is
In the install folder, \`%LOCALAPPDATA%\\Programs\\Glimpad\\config.json\`. You can edit it with Glimpad running: it reloads by itself.

## Main fields
\`\`\`
{
  "porta": 3000,                 // port
  "acesso": "rede-local",        // or "tailscale"
  "capaEmAltaResolucao": false,  // true sends the song name to Apple
  "logDetalhado": false,         // true shows songs and devices in the log
  "nomeDoPC": "",                // empty uses the Windows name
  "atalhos": [ ... ],            // shortcuts
  "modoNoturno": { "ativo": true, "inicio": "23:00", "fim": "07:00" },
  "protecaoDeTela": { "moverPixels": true, "escurecerAposMinutos": 5 },
  "temperatura": { "libreHardwareMonitorUrl": "http://localhost:8085/data.json" }
}
\`\`\`

## Each shortcut
- \`id\`: unique, no spaces.
- \`nome\`, \`icone\` and \`cor\`: name, icon and color shown on the phone.
- \`tipo\`: \`app\` or \`site\`.
- \`alvo\`: program, folder or address.
- \`abrirNo\`: \`pc\` (default) or \`celular\` (phone, sites only).
- \`noInicio\`: shows in the Home screen row.

Available icons: \`globe\`, \`folder\`, \`printer\`, \`flask\`, \`shopping-bag\`, \`sparkles\`, \`gauge\`, \`terminal\`, \`code\`, \`music\`, \`film\`, \`mail\`, \`chat\`, \`game\`, \`calendar\`, \`camera\`, \`box\`.`,
  },
  temperaturas: {
    resumo: "Temperatures and GPU usage come from LibreHardwareMonitor, a free program. Without it, the panel works normally and shows \"no sensor\".",
    md: `## Set up LibreHardwareMonitor
1. Download [LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) and open it **as administrator**.
2. In **Options**, turn on **Remote Web Server** (port 8085), **Start Minimized**, **Minimize To Tray** and **Run On Windows Startup**.
3. Done: Glimpad reads the data from \`http://localhost:8085/data.json\`, only inside the PC itself.`,
  },
  tailscale: {
    resumo: "With Tailscale, the panel works away from home, gets HTTPS and nobody on your Wi-Fi can talk to the PC.",
    definicao: { rotulo: "What Tailscale is", texto: "A free private network between your devices. The PC and the phone sign in to the same account and talk over an encrypted connection, from anywhere." },
    md: `## Set it up
1. Install Tailscale on the PC and on the iPhone and sign in to **the same account** on both.
2. On the [admin page](/en/docs/administracao), change the access mode to **Tailscale** and restart.
3. Glimpad turns on \`tailscale serve\` by itself. The admin page shows the address, ending in \`.ts.net\`, or what is still missing.
4. On the iPhone, open that address, pair again and add it to the Home Screen from there.

## If Glimpad can't turn it on by itself
In a terminal on the PC, run \`tailscale serve --bg 3000\` (change 3000 to your port if you changed it) and use the address it prints.`,
  },
  problemas: {
    resumo: "Ways out of the most common problems.",
    md: `## The phone doesn't connect
- Check that the PC and the phone are on the same Wi-Fi, or both on Tailscale.
- The first time, Windows asks about the Firewall: it must be **Allow access** on **Private networks**. If you clicked cancel, search the Start menu for **Allow an app through Windows Firewall**, click **Change settings** and check **Private** on the Node.js line.
- Check that Glimpad is running: Start menu > **Glimpad > Iniciar o Glimpad** (start).

## The pairing code doesn't work
It only works while the **Parear celular** (pair phone) page is open on the PC, for 5 minutes and once. After 10 wrong tries it is replaced for safety: use the code shown on the page.

## The player or volume don't show up
The music has to be in an app that shows up in the Windows media controls. Errors go to **Pasta de logs** (logs folder) in the Start menu.

## Sleep hibernates instead
If hibernation is on in Windows, the command may hibernate. To turn it off: \`powercfg /h off\` in a terminal as administrator.

## Still not solved
Open an issue on [GitHub](https://github.com/joaorios34-ai/glimpad/issues) with the version and what happened.`,
  },
  desinstalar: {
    resumo: "Remove Glimpad from Windows, with or without deleting your data.",
    md: `## Uninstall
From the Start menu, **Glimpad > Desinstalar** (uninstall), or in **Settings > Installed apps**.

At the end, the uninstaller asks whether to also delete your settings and paired devices. Choose **No** if you plan to install it again.

## On the phone
Remove the icon from the Home Screen, or clear the site data in Safari.

## Remove a single device
Open **Parear celular** (pair phone) on the PC and remove the device from the list. It is disconnected right away.`,
  },
};
