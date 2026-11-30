// EVIDENCIA pour macOS : une fenêtre native qui affiche la démo en ligne.
// L'application web (Next.js + Supabase) reste la seule source de vérité :
// chaque mise en ligne sur Netlify est visible ici sans réinstaller l'app.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::path::{Path, PathBuf};

use tauri::menu::{Menu, MenuItem, Submenu};
use tauri::webview::{DownloadEvent, WebviewWindowBuilder};
use tauri::{Manager, WebviewUrl};

/// Adresse de l'application web.
const APP_URL: &str = "https://evidencia-competences.netlify.app";

/// Injecté dans chaque page : les liens d'export (PDF, Excel) deviennent des
/// téléchargements, au lieu de remplacer l'application par le fichier.
const INIT_SCRIPT: &str = r#"
(function () {
  if (window.__evidenciaDesktop) return;
  window.__evidenciaDesktop = true;
  var EXPORT = /^\/api\/(plan\/[^\/]+\/(pdf|xlsx)|referentiel-modele)(\/|$)/;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    try {
      var u = new URL(a.href, location.href);
      if (u.origin === location.origin && EXPORT.test(u.pathname)) a.setAttribute('download', '');
    } catch (_) {}
  }, true);
})();
"#;

/// Évite d'écraser un fichier déjà présent : « plan.pdf » devient « plan (2).pdf ».
fn free_path(dir: &Path, file_name: &str) -> PathBuf {
    let candidate = dir.join(file_name);
    if !candidate.exists() {
        return candidate;
    }
    let p = Path::new(file_name);
    let stem = p.file_stem().and_then(|s| s.to_str()).unwrap_or("export");
    let ext = p.extension().and_then(|s| s.to_str());
    for n in 2.. {
        let name = match ext {
            Some(e) => format!("{stem} ({n}).{e}"),
            None => format!("{stem} ({n})"),
        };
        let c = dir.join(name);
        if !c.exists() {
            return c;
        }
    }
    unreachable!()
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            // Menu macOS standard (Édition : copier/coller…) + un menu Navigation.
            let handle = app.handle();
            let back = MenuItem::with_id(handle, "back", "Page précédente", true, Some("CmdOrCtrl+["))?;
            let forward = MenuItem::with_id(handle, "forward", "Page suivante", true, Some("CmdOrCtrl+]"))?;
            let home = MenuItem::with_id(handle, "home", "Accueil", true, Some("CmdOrCtrl+Shift+H"))?;
            let reload = MenuItem::with_id(handle, "reload", "Recharger", true, Some("CmdOrCtrl+R"))?;
            let nav = Submenu::with_items(handle, "Navigation", true, &[&back, &forward, &home, &reload])?;
            let menu = Menu::default(handle)?;
            menu.append(&nav)?;
            app.set_menu(menu)?;

            WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title("EVIDENCIA · Compétences et plan de formation")
                .inner_size(1320.0, 860.0)
                .min_inner_size(980.0, 640.0)
                .center()
                .initialization_script(INIT_SCRIPT)
                .on_download(|webview, event| {
                    match event {
                        DownloadEvent::Requested { destination, .. } => {
                            let name = destination
                                .file_name()
                                .and_then(|n| n.to_str())
                                .filter(|n| !n.is_empty())
                                .unwrap_or("export-evidencia")
                                .to_string();
                            let dir = webview
                                .app_handle()
                                .path()
                                .download_dir()
                                .unwrap_or_else(|_| std::env::temp_dir());
                            *destination = free_path(&dir, &name);
                        }
                        DownloadEvent::Finished { path, success, .. } => {
                            // Ouvre le fichier dans Aperçu / Excel une fois téléchargé.
                            if let (true, Some(p)) = (success, path) {
                                let _ = std::process::Command::new("open").arg(p).spawn();
                            }
                        }
                        _ => {}
                    }
                    true
                })
                .build()?;
            Ok(())
        })
        .on_menu_event(|app, event| {
            let Some(win) = app.get_webview_window("main") else { return };
            let _ = match event.id().as_ref() {
                "back" => win.eval("history.back()"),
                "forward" => win.eval("history.forward()"),
                "reload" => win.eval("location.reload()"),
                "home" => win.eval(&format!("location.href = {:?}", APP_URL)),
                _ => Ok(()),
            };
        })
        .run(tauri::generate_context!())
        .expect("impossible de lancer EVIDENCIA");
}
