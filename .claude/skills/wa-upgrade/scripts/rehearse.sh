#!/usr/bin/env bash
# Rehearse a Web Awesome upgrade in a throwaway copy of the current commit.
#
#   rehearse.sh <version> [work-dir]
#
# Lays the Free package at <version> over the installed Pro package, so the
# manifest still describes every registry component. Pro-only components stay
# on the installed version. Needs the docs dependencies installed in the main
# checkout. Nothing outside the work directory changes.
set -euo pipefail

version=${1:?usage: rehearse.sh <version> [work-dir]}
root=$(git rev-parse --show-toplevel)
main=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
work=${2:-$(mktemp -d)}
copy=$work/kigumi-$version
pro_src=$main/docs/node_modules/@awesome.me/webawesome-pro

[ -f "$pro_src/dist/custom-elements.json" ] || {
  echo "Pro package missing: install the docs dependencies in the main checkout." >&2
  exit 1
}
[ ! -e "$copy" ] || { echo "$copy exists already." >&2; exit 1; }

mkdir -p "$work/free-$version"
(cd "$work/free-$version" && npm pack "@awesome.me/webawesome@$version" --silent >/dev/null && tar xzf ./*.tgz)
free=$work/free-$version/package

git clone -q --local "$root" "$copy"
cp -R "$root/node_modules" "$copy/node_modules"
cd "$copy"

# Replace the package inside the pnpm store, where its own dependencies resolve.
store=$(find node_modules/.pnpm -maxdepth 1 -name '@awesome.me+webawesome@*' | head -1)/node_modules/@awesome.me/webawesome
[ -d "$store" ] || { echo "Free package not found in the copy." >&2; exit 1; }
rm -rf "${copy:?}/$store"
cp -R "$free" "$store"

pro=docs/node_modules/@awesome.me/webawesome-pro
mkdir -p "$pro"
cp -RL "$pro_src/." "$pro/"
cp -R "$free/dist/events/." "$pro/dist/events/"
cp -R "$free/dist/components/." "$pro/dist/components/"
node - "$pro/dist/custom-elements.json" "$free/dist/custom-elements.json" <<'JS'
const fs = require('node:fs');
const [proPath, freePath] = process.argv.slice(2);
const pro = JSON.parse(fs.readFileSync(proPath, 'utf8'));
const free = JSON.parse(fs.readFileSync(freePath, 'utf8'));
const tags = (m) => (m.declarations ?? []).map((d) => d.tagName).filter(Boolean);
const freeTags = new Set(free.modules.flatMap(tags));
const freePaths = new Set(free.modules.map((m) => m.path));
pro.modules = pro.modules
  .filter((m) => !freePaths.has(m.path) && !tags(m).some((t) => freeTags.has(t)))
  .concat(free.modules);
fs.writeFileSync(proPath, JSON.stringify(pro));
JS

for step in generate:metadata generate:templates generate:skill-refs; do
  pnpm -s "$step" >"$work/$version-${step#*:}.log" 2>&1 || {
    echo "$step failed, see $work/$version-${step#*:}.log" >&2
    exit 1
  }
done
if grep -q 'Skipping metadata' "$work/$version-metadata.log"; then
  echo "Metadata was not regenerated, so this run proves nothing." >&2
  exit 1
fi

check() {
  local name=$1 status=pass
  shift
  "$@" >"$work/$version-$name.log" 2>&1 || status=FAIL
  echo "$status  $name  ($work/$version-$name.log)"
}
check typecheck pnpm -s typecheck:templates &
check cem-sync pnpm -s validate:cem-sync &
check unit-tests pnpm -s test --maxWorkers=50% &
wait
echo "Generated changes: git -C $copy diff --stat"
