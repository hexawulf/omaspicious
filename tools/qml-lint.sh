#!/bin/bash
# Author: 0xWulf
# Desc: Checks every QML file of the plugin with qmllint and Omarchy's own rules. Needs Omarchy 4.6.
# Date: 2026-12-30
set -euo pipefail
shell="${OMARCHY_PATH:-/usr/share/omarchy}/shell"
lint="$(command -v qmllint6 || command -v qmllint || echo /usr/lib/qt6/bin/qmllint)"
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
ln -s "$shell" "$work/qs"
# Omarchy switches these two off. Here they catch misspelt names.
sed -e 's/^MissingProperty=disable/MissingProperty=warning/' -e 's/^UnqualifiedAccess=disable/UnqualifiedAccess=warning/' \
  "$shell/.qmllint.ini" > "$work/.qmllint.ini"
cp -r ./*.qml panel engine tools "$work/"
cd "$work"
# Omarchy's colour and style groups have no type that qmllint knows, so members of a bare QObject pass.
find . -path ./qs -prune -o -name '*.qml' -print | sort | xargs "$lint" -I "$work" > "$work/report" 2>&1 || true
[ -s "$work/report" ] && ! grep -qE '^(Warning|Error): ' "$work/report" && { cat "$work/report"; exit 1; }
if grep -E '^(Warning|Error): ' "$work/report" | grep -vE 'on type "?QObject"? |with type QObject '; then
  exit 1
fi
echo "qmllint: clean"
