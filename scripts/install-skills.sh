#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
command -v git >/dev/null || { echo 'Install Git first'; exit 1; }
# Download only the named folders; do not execute code from downloaded repositories.
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p .agents/skills
copy_skill() {
  local source="$1" name="$2" destination=".agents/skills/$2"
  test -f "$source/SKILL.md" || { echo "Missing upstream skill: $name"; return 1; }
  if [ -e "$destination" ]; then echo "Already exists: $destination (left unchanged)"; return; fi
  cp -R "$source" "$destination"
  echo "Installed $destination — inspect SKILL.md before use"
}
git clone --depth 1 https://github.com/anthropics/skills.git "$tmp/anthropic"
copy_skill "$tmp/anthropic/skills/frontend-design" frontend-design
git clone --depth 1 https://github.com/vercel-labs/agent-skills.git "$tmp/vercel"
for name in react-best-practices web-design-guidelines; do
  folder=$(find "$tmp/vercel/skills" -type d -name "$name" -print -quit)
  if [ -z "$folder" ]; then echo "Upstream layout changed: $name"; exit 1; fi
  copy_skill "$folder" "$name"
done
git clone --depth 1 https://github.com/openai/skills.git "$tmp/openai"
copy_skill "$tmp/openai/skills/.curated/playwright" playwright
printf '\nDone. Review upstream skills and reload Codex if needed.\n'
