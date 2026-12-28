#!/bin/bash
# EVIDENCIA : met evidencia.dz/app à la dernière version contrôlée du site de l'équipe.
# Lit la liste officielle (EMPREINTES.txt), télécharge seulement les fichiers changés, vérifie chaque empreinte,
# copie l'ancienne version, puis remplace. index.html passe en dernier. Rien n'est jamais supprimé.
set -u; umask 022
SRC="${SRC:-https://raw.githubusercontent.com/EVIDENCIAcademy/depot/gh-pages/portail}"
OK="${OK:-https://raw.githubusercontent.com/EVIDENCIAcademy/depot/gh-pages/maj/controlee.txt}" # « version empreinte-de-la-liste », écrit seulement après le contrôle
APP="${APP:-$HOME/public_html/app}"; ETAT="${ETAT:-$HOME/evidencia_maj}"
mkdir -p "$ETAT"; exec 9>"$ETAT/verrou"; flock -n 9 || exit 0
note() { echo "$(date '+%F %T') $*" >> "$ETAT/journal.txt"; }
[ -f "$APP/index.html" ] || { note "ARRET : dossier de l'application introuvable ($APP)"; exit 1; }
T=$(mktemp -d "$ETAT/tmp.XXXXXX") || exit 1; trap 'rm -rf "$T"' EXIT
curl -fsS --max-time 60 "$SRC/EMPREINTES.txt" -o "$T/L" || { note "liste illisible, rien changé"; exit 1; }
[ "$(tail -n 1 "$T/L")" = "# FIN" ] || { note "liste incomplète, rien changé"; exit 1; }
# seule la liste contrôlée est posée ; une version plus récente attend son contrôle
curl -fsS --max-time 60 "$OK" -o "$T/ok" || { note "autorisation illisible, rien changé"; exit 1; }
E=$(sha256sum < "$T/L" | cut -c1-64); read -r VC EC < "$T/ok"
[ "$E" = "${EC:-}" ] || { echo "$(date '+%F %T') $(head -n 1 "$T/L") en attente de contrôle (contrôlée : ${VC:-?})" > "$ETAT/attente.txt"; exit 0; }
CH=()
while read -r h f; do
  case "$h" in \#*|'') continue;; esac
  [[ "$h" =~ ^[0-9a-f]{64}$ && "$f" =~ ^[A-Za-z0-9_][A-Za-z0-9_./-]*$ && "$f" != *..* && "$f" =~ \.(html|js|css|png|jpg|gif|webp|svg|woff2|ttf|json|pdf|webmanifest)$ ]] || { note "ligne refusée : $f, rien changé"; exit 1; }
  [ -f "$APP/$f" ] && [ "$(sha256sum < "$APP/$f" | cut -c1-64)" = "$h" ] && continue
  mkdir -p "$T/n/$(dirname "$f")"
  curl -fsS --max-time 120 "$SRC/$f" -o "$T/n/$f" || { note "téléchargement impossible : $f, rien changé"; exit 1; }
  [ "$(sha256sum < "$T/n/$f" | cut -c1-64)" = "$h" ] || { note "empreinte différente : $f, rien changé"; exit 1; }
  CH+=("$f")
done < "$T/L"
[ ${#CH[@]} -eq 0 ] && { date '+%F %T' > "$ETAT/dernier_controle.txt"; exit 0; }
S="$ETAT/sauvegardes/$(date +%F_%Hh%M%S)"
for f in "${CH[@]}"; do if [ -f "$APP/$f" ]; then mkdir -p "$S/$(dirname "$f")" && cp -p "$APP/$f" "$S/$f" || { note "copie de secours impossible, rien changé"; exit 1; }; fi; done
poser() { mkdir -p "$APP/$(dirname "$1")" && cp "$T/n/$1" "$APP/$1.nouveau" && mv -f "$APP/$1.nouveau" "$APP/$1" || { note "ECHEC en posant $1 ; ancienne version dans $S"; exit 1; }; }
for f in "${CH[@]}"; do [ "$f" = index.html ] || poser "$f"; done
for f in "${CH[@]}"; do [ "$f" = index.html ] && poser "$f"; done
date '+%F %T' > "$ETAT/dernier_controle.txt"; note "mis à jour : ${CH[*]} ; copie avant : $S"
mkdir -p "$S"; cmp -s "$T/L" "$APP/EMPREINTES.txt" || { [ -f "$APP/EMPREINTES.txt" ] && cp -p "$APP/EMPREINTES.txt" "$S/EMPREINTES.txt"; cp "$T/L" "$APP/EMPREINTES.txt"; }
exit 0
