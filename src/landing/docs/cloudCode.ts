/**
 * Blocos de código do tutorial de nuvem. Ficam compartilhados entre os idiomas
 * para que o teste de i18n compare blocos idênticos em todas as traduções.
 */

export const CLOUD_WINDOWS_LINK = String.raw`:: Com o EliasNote fechado, mova a pasta para a nuvem e crie o link
:: Troque os caminhos pelos do seu serviço e usuário
move "%APPDATA%\com.eliasnote.desktop" "C:\Users\SEU_USUARIO\Google Drive\EliasNote"
mklink /J "%APPDATA%\com.eliasnote.desktop" "C:\Users\SEU_USUARIO\Google Drive\EliasNote"`;

export const CLOUD_MAC_LINUX_LINK = String.raw`# macOS (exemplo com iCloud Drive; ajuste o caminho do seu serviço)
mv "$HOME/Library/Application Support/com.eliasnote.desktop" "$HOME/Library/Mobile Documents/com~apple~CloudDocs/EliasNote"
ln -s "$HOME/Library/Mobile Documents/com~apple~CloudDocs/EliasNote" "$HOME/Library/Application Support/com.eliasnote.desktop"

# Linux (exemplo com Dropbox)
mv "$HOME/.local/share/com.eliasnote.desktop" "$HOME/Dropbox/EliasNote"
ln -s "$HOME/Dropbox/EliasNote" "$HOME/.local/share/com.eliasnote.desktop"`;

export const CLOUD_GIT_POWERSHELL = String.raw`$pasta = "C:\Backups\eliasnote-backup"
$destino = Join-Path $pasta ("snapshots\" + (Get-Date -Format "yyyy-MM-dd"))
New-Item -ItemType Directory -Force $destino | Out-Null
Copy-Item "$env:APPDATA\com.eliasnote.desktop\*" $destino -Recurse -Force
Set-Location $pasta
git add snapshots
git commit -m "backup: $(Get-Date -Format 'yyyy-MM-dd')"
git push`;

export const CLOUD_GIT_BASH = String.raw`pasta="$HOME/Backups/eliasnote-backup"
destino="$pasta/snapshots/$(date +%F)"
mkdir -p "$destino"
# macOS: troque pela pasta em ~/Library/Application Support/com.eliasnote.desktop
cp -R "$HOME/.local/share/com.eliasnote.desktop/." "$destino/"
cd "$pasta"
git add snapshots
git commit -m "backup: $(date +%F)"
git push`;
