#!/usr/bin/env bash
# Run a read-only Codex second-pass review using a temporary writable CODEX_HOME.
# This avoids sandbox restrictions on ~/.codex and never leaves an auth copy in the project.
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROMPT_FILE="$SKILL_DIR/references/codex-review-prompt.md"
MODEL_NAME=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --prompt) PROMPT_FILE="$2"; shift 2 ;;
    --model) MODEL_NAME="$2"; shift 2 ;;
    --root) DESIGN_PROJECT_ROOT="$2"; shift 2 ;;
    -h|--help)
      echo "Usage: run-with-codex.sh [--root <project>] [--prompt <file>] [--model <model>]"
      echo "Runs codex exec in read-only mode and writes .design/verification/codex-review.md"
      exit 0 ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done

ROOT="${DESIGN_PROJECT_ROOT:-$(pwd)}"
while [[ "$ROOT" != "/" && ! -f "$ROOT/DESIGN.tokens.json" ]]; do
  ROOT="$(dirname "$ROOT")"
done
if [[ ! -f "$ROOT/DESIGN.tokens.json" ]]; then
  echo "Could not find DESIGN.tokens.json from $ROOT. Pass --root <project>." >&2
  exit 2
fi
if [[ ! -f "$PROMPT_FILE" ]]; then
  echo "Review prompt not found: $PROMPT_FILE" >&2
  exit 2
fi

CODEX_BIN="${CODEX_BIN:-$(command -v codex 2>/dev/null || true)}"
if [[ -z "$CODEX_BIN" ]]; then
  echo "codex CLI not found. Install @openai/codex or set CODEX_BIN." >&2
  exit 2
fi

OUT_DIR="$ROOT/.design/verification"
mkdir -p "$OUT_DIR"
OUT_FILE="$OUT_DIR/codex-review.md"
LOG_FILE="$OUT_DIR/codex-run.log"
STATUS_FILE="$OUT_DIR/codex-run-status.json"
rm -f "$OUT_FILE"

TMP_HOME="$(mktemp -d "${TMPDIR:-/tmp}/indexed-frontend-design-codex.XXXXXX")"
cleanup() { rm -rf "$TMP_HOME"; }
trap cleanup EXIT
chmod 700 "$TMP_HOME"

AUTH_SRC="${CODEX_AUTH_FILE:-$HOME/.codex/auth.json}"
if [[ -f "$AUTH_SRC" ]]; then
  cp "$AUTH_SRC" "$TMP_HOME/auth.json"
  chmod 600 "$TMP_HOME/auth.json"
elif [[ -z "${OPENAI_API_KEY:-}" ]]; then
  echo "No Codex auth found ($AUTH_SRC) and OPENAI_API_KEY is unset." >&2
  exit 2
fi

PROMPT="$(cat "$PROMPT_FILE")"
STARTED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

CMD=("$CODEX_BIN" exec --skip-git-repo-check --ignore-user-config -s read-only --ephemeral
  -c 'approval_policy="never"' -C "$ROOT")
if [[ -n "$MODEL_NAME" ]]; then CMD+=(-m "$MODEL_NAME"); fi
CMD+=(-o "$OUT_FILE" "$PROMPT")

set +e
CODEX_HOME="$TMP_HOME" "${CMD[@]}" > "$LOG_FILE" 2>&1
STATUS=$?
set -e

FINISHED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
STATUS_LABEL="ok"
EXIT_CODE="$STATUS"

if [[ $STATUS -ne 0 || ! -s "$OUT_FILE" ]]; then
  if grep -qiE "usage limit|quota|rate limit" "$LOG_FILE" 2>/dev/null; then
    STATUS_LABEL="blocked_quota"
    EXIT_CODE=3
  else
    STATUS_LABEL="failed"
    if [[ "$STATUS" -eq 0 ]]; then EXIT_CODE=1; else EXIT_CODE="$STATUS"; fi
  fi
fi

OUT_REL=""
if [[ -s "$OUT_FILE" ]]; then OUT_REL=".design/verification/codex-review.md"; fi

cat > "$STATUS_FILE" <<JSON
{
  "startedAt": "$STARTED_AT",
  "finishedAt": "$FINISHED_AT",
  "status": "$STATUS_LABEL",
  "exitCode": $EXIT_CODE,
  "model": "${MODEL_NAME:-default}",
  "prompt": "$(basename "$PROMPT_FILE")",
  "output": "$OUT_REL",
  "log": ".design/verification/codex-run.log"
}
JSON

if [[ "$STATUS_LABEL" == "blocked_quota" ]]; then
  echo "Codex review blocked by account usage limit. See $LOG_FILE"
  exit 3
elif [[ $STATUS -ne 0 || ! -s "$OUT_FILE" ]]; then
  echo "Codex exec failed (exit $STATUS). See $LOG_FILE"
  exit "$EXIT_CODE"
fi

echo "Codex review written to $OUT_FILE"
