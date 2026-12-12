#!/usr/bin/env bash
# Package the v4 delivery archive (same structure as v3):
#   README.txt + site/{dist,start.sh,static-server.mjs} + source/<project>
# Excludes build artifacts, secrets and local-only folders.
set -euo pipefail

PROJ=/home/z/my-project
STAGE=/tmp/v4stage
OUT_TAR="$PROJ/download/Engr_Librado_Elnas_60th_Birthday_Invitation_v4.tar"

rm -rf "$STAGE" "$OUT_TAR"
mkdir -p "$STAGE/site" "$STAGE/source"

# ---- site/ : the built, ready-to-run website ------------------------------
cp -r "$PROJ/out/." "$STAGE/site/dist/"
cp "$PROJ/skills/site-deploy/templates/static-server.mjs" "$STAGE/site/"
cp "$PROJ/skills/site-deploy/templates/static.sh" "$STAGE/site/start.sh"
sed -i 's|export SPA_FALLBACK=1|export SPA_FALLBACK=0|' "$STAGE/site/start.sh"

# ---- source/ : the editable project ---------------------------------------
rsync -a \
  --exclude 'node_modules' --exclude '.next' --exclude 'out' \
  --exclude '.git' --exclude '.env' --exclude '.zcode-site' \
  --exclude 'upload' --exclude 'download' --exclude 'tsconfig.tsbuildinfo' \
  --exclude 'agent-ctx' \
  "$PROJ/" "$STAGE/source/"
rm -f "$STAGE/source/site" 2>/dev/null || true

# ---- README.txt ------------------------------------------------------------
cp "$PROJ/scripts/README_v4.txt" "$STAGE/README.txt"

# ---- pack ------------------------------------------------------------------
tar -cf "$OUT_TAR" -C "$STAGE" README.txt site source
ls -la "$OUT_TAR"
echo "--- entries:"; tar -tf "$OUT_TAR" | wc -l
echo "--- top level:"; tar -tf "$OUT_TAR" | sed 's|/.*||' | sort -u
