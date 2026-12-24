#!/usr/bin/env bash
# Знімки дизайну й перевірки одразу: bash scripts/look.sh <дизайн> <папка>
node scripts/shots.mjs "$1" "$2" 1440 900 uk 0 14 & node scripts/shots.mjs "$1" "$2" 390 844 uk 0 24 &
ORDER=1 node scripts/shots.mjs "$1" "$2" 1440 900 uk 0 1 & ORDER=1 node scripts/shots.mjs "$1" "$2" 390 844 uk 0 1 &
npx playwright test -g "$1" 2>&1 | grep -vE '^\[[0-9]+/|^$' | cut -c1-900 | head -60 &
npx vitest run 2>&1 | grep -E "FAIL|Error:|Tests" &
wait
