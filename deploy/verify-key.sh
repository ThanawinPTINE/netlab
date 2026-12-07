#!/usr/bin/env bash
# NETLab — check that the OPENROUTER_API_KEY in /opt/netlab/.env actually works.
#
#   sudo bash /tmp/netlab/verify-key.sh
#
# Reads the key out of the .env the backend itself uses, so it tests the real
# deployed value rather than a copy. It prints the HTTP status, the latency and
# the model's reply — never the key, and the key never reaches a command line,
# so it stays out of shell history and out of `ps`. Needs sudo only because
# .env is 600 and owned by netlab.
set -uo pipefail

ENV=/opt/netlab/.env
[[ $EUID -eq 0 ]] || { echo "ERROR: run with sudo"; exit 1; }
[[ -r $ENV ]] || { echo "ERROR: cannot read $ENV"; exit 1; }

KEY=$(grep -m1 '^OPENROUTER_API_KEY=' "$ENV" | cut -d= -f2- | tr -d '\r\n "'"'")
MODEL=$(grep -m1 '^MODEL_DEFAULT=' "$ENV" | cut -d= -f2- | tr -d '\r\n "'"'")
MODEL=${MODEL:-google/gemini-2.5-flash}

if [[ -z $KEY ]]; then
    echo "FAIL: OPENROUTER_API_KEY is empty in $ENV"
    exit 1
fi
echo "key in .env : ${#KEY} characters, starts ${KEY:0:8}…"
echo "model       : $MODEL"
echo

OUT=$(mktemp); trap 'rm -f "$OUT"' EXIT
# --header-file, not -H on the argv: a key on the command line shows up in ps
HDR=$(mktemp); chmod 600 "$HDR"; trap 'rm -f "$OUT" "$HDR"' EXIT
printf 'Authorization: Bearer %s\n' "$KEY" > "$HDR"

CODE=$(curl -s --max-time 60 -o "$OUT" -w '%{http_code} %{time_total}' \
    https://openrouter.ai/api/v1/chat/completions \
    -H @"$HDR" -H 'Content-Type: application/json' \
    -d "{\"model\":\"$MODEL\",\"max_tokens\":60,\"messages\":[{\"role\":\"user\",\"content\":\"Reply with one short Thai sentence: what is a static route for?\"}]}")

echo "openrouter  : HTTP ${CODE% *}  (${CODE#* }s)"
python3 - "$OUT" <<'PY'
import json, sys
try:
    d = json.load(open(sys.argv[1]))
except Exception as e:
    print("reply       : could not parse response:", e); raise SystemExit(1)
if "error" in d:
    print("FAIL        :", d["error"].get("message", d["error"]))
    raise SystemExit(1)
print("answered by :", d.get("model"))
print("reply       :", d["choices"][0]["message"]["content"].strip()[:160])
print()
print("PASS — the deployed key works")
PY
