#!/usr/bin/env bash
# Register this reusable skill for shared Agent Skills, Claude Code and Codex CLI.
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILL_NAME="$(basename "$SKILL_DIR")"
FORCE=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --force) FORCE=1; shift ;;
    -h|--help)
      echo "Usage: install-skill.sh [--force]"
      echo "Links '$SKILL_NAME' into:"
      echo "  <project>/.claude/skills/$SKILL_NAME (when inside a project)"
      echo "  ~/.agents/skills/$SKILL_NAME"
      echo "  ~/.claude/skills/$SKILL_NAME"
      echo "  ~/.codex/skills/$SKILL_NAME"
      exit 0 ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done

link_to() {
  local target="$1" desired="$2" label="$3"
  mkdir -p "$(dirname "$target")"
  if [[ -L "$target" ]]; then
    ln -sfn "$desired" "$target"
    echo "✓ updated $label -> $desired"
  elif [[ -e "$target" ]]; then
    if [[ "$FORCE" -eq 1 ]]; then
      local backup="${target}.bak.$(date +%s)"
      mv "$target" "$backup"
      ln -s "$desired" "$target"
      echo "✓ backed up existing to $backup and linked $label"
    else
      echo "! $label already exists and is not a symlink; skipped (use --force to back up and replace)"
    fi
  else
    ln -s "$desired" "$target"
    echo "✓ linked $label -> $desired"
  fi
}

chmod +x "$SKILL_DIR/scripts/"*.sh "$SKILL_DIR/scripts/"*.mjs 2>/dev/null || true

# Project-local Claude Code registration when the skill lives in <root>/.agents/skills/<name>
PROJECT_ROOT="$(cd "$SKILL_DIR/../../.." 2>/dev/null && pwd || true)"
if [[ -n "${PROJECT_ROOT:-}" && ( -f "$PROJECT_ROOT/DESIGN.tokens.json" || -f "$PROJECT_ROOT/atlas.manifest.json" ) && "$SKILL_DIR" == "$PROJECT_ROOT/.agents/skills/"* ]]; then
  link_to "$PROJECT_ROOT/.claude/skills/$SKILL_NAME" "../../.agents/skills/$SKILL_NAME" "project .claude/skills/$SKILL_NAME"
fi

# Shared Agent Skills directory
link_to "$HOME/.agents/skills/$SKILL_NAME" "$SKILL_DIR" "~/.agents/skills/$SKILL_NAME"
# Claude Code
link_to "$HOME/.claude/skills/$SKILL_NAME" "../../.agents/skills/$SKILL_NAME" "~/.claude/skills/$SKILL_NAME"
# Codex CLI user skills
link_to "$HOME/.codex/skills/$SKILL_NAME" "$SKILL_DIR" "~/.codex/skills/$SKILL_NAME"

echo "Done. Restart the agent session if the skill is not discovered immediately."
