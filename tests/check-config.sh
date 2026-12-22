#!/usr/bin/env bash
# Loads the package files and the dashboard with the real Home Assistant (in Docker), as a new
# user would. Give a version to try another one:  tests/check-config.sh 2026.10.3
set -euo pipefail
cd "$(dirname "$0")/.."
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
cp -r packages dashboards "$dir/"
printf 'homeassistant:\n  packages: !include_dir_named packages\n' > "$dir/configuration.yaml"
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$dir:/config" --entrypoint sh \
  "ghcr.io/home-assistant/home-assistant:${1:-stable}" -c '
    python3 -m homeassistant --script check_config -c /config > /tmp/out 2>&1 || { cat /tmp/out; exit 1; }
    cat /tmp/out
    if grep -qiE "failed config|incorrect config|error" /tmp/out; then exit 1; fi
    python3 -c "
from homeassistant.util.yaml import load_yaml
views = load_yaml(\"/config/dashboards/home_hub.yaml\")[\"views\"]
print(\"Dashboard views:\", \", \".join(v[\"path\"] for v in views))"'
