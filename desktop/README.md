# EVIDENCIA pour macOS

Une vraie application Mac (icône dans le Dock, fenêtre dédiée, menus natifs) qui affiche
la démo en ligne <https://evidencia-competences.netlify.app>. Les données restent dans
Supabase : ce que l'on saisit dans l'app Mac est visible sur le web, et inversement.
Chaque mise à jour du site apparaît dans l'app sans la réinstaller.

## Télécharger

Dernière version : <https://github.com/evidenciacademy/depot/releases/download/mac-latest/EVIDENCIA-macOS.dmg>

Le fichier fonctionne sur les Mac Apple Silicon (M1 à M4) et Intel, macOS 11 Big Sur ou plus récent.

## Installer (première fois)

1. Ouvrir `EVIDENCIA-macOS.dmg` et glisser **EVIDENCIA** dans **Applications**.
2. Lancer EVIDENCIA depuis Applications. macOS affiche « Apple n'a pas pu vérifier… » : cliquer **OK**
   (ou **Terminé**), car l'app n'est pas signée par un compte développeur Apple payant.
3. Ouvrir **Réglages Système › Confidentialité et sécurité**, descendre jusqu'à la ligne
   « EVIDENCIA a été bloquée… » et cliquer **Ouvrir quand même**, puis confirmer avec le mot de passe du Mac.

Ensuite l'app s'ouvre normalement. Alternative pour les habitués du Terminal :

```bash
xattr -dr com.apple.quarantine /Applications/EVIDENCIA.app
```

## Ce que fait l'app

- Écran d'attente aux couleurs EVIDENCIA, puis ouverture de la démo ; message clair si Internet est coupé.
- Exports PDF et Excel enregistrés dans **Téléchargements**, puis ouverts automatiquement.
- Menu **Navigation** : Page précédente (⌘[), Page suivante (⌘]), Accueil (⇧⌘H), Recharger (⌘R).
- Menu **Édition** standard : copier, coller, tout sélectionner.

## Construire

Le workflow `.github/workflows/mac-app.yml` construit le `.dmg` sur un Mac de GitHub Actions
à chaque modification de `desktop/` sur `main` (ou à la demande, onglet Actions › « Application macOS » › Run workflow)
et le publie sous la release `mac-latest`.

En local, sur un Mac avec Rust et Node.js :

```bash
cd desktop
npm ci
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npm run build:mac
```

Pour changer l'adresse du site, modifier `APP_URL` dans `src-tauri/src/main.rs` et `dist/index.html`.
Pour changer l'icône, remplacer `app-icon.png` (1024 × 1024) puis lancer `npm run icon`.
