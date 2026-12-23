#!/usr/bin/env bash
# Rehearse a Web Awesome upgrade in a throwaway copy of the current commit.
#
#   rehearse.sh <version> [work-dir]
#
# Installs the Free package at <version> and lays it over the installed Pro
# package, so the manifest still describes every registry component. Pro-only
# components stay on the installed Pro version, and the result says so. Needs
# the docs dependencies installed in the main checkout. Nothing outside the
# work directory changes. Exits 1 when a check fails.
set -euo pipefail

version=${1:?usage: rehearse.sh <version> [work-dir]}
root=$(git rev-parse --show-toplevel)
main=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
work=${2:-$(mktemp -d)}
mkdir -p "$work"
work=$(cd "$work" && pwd -P)
copy=$work/kigumi-$version
pro_src=$main/docs/node_modules/@awesome.me/webawesome-pro

[ -f "$pro_src/dist/custom-elements.json" ] || {
  echo "Pro package missing: install the docs dependencies in the main checkout." >&2
  exit 1
}
[ ! -e "$copy" ] || { echo "$copy exists already." >&2; exit 1; }

run() {
  local name=$1
  shift
  "$@" >"$work/$version-$name.log" 2>&1 || {
    echo "$name failed, see $work/$version-$name.log" >&2
    exit 1
  }
}

git clone -q --local "$root" "$copy"
cd "$copy"
free=node_modules/@awesome.me/webawesome
run install pnpm install --frozen-lockfile --prefer-offline --ignore-scripts
cp "$free/dist/custom-elements.json" "$work/$version-pinned-free.json"
# A real install brings the target's own dependencies. The pins go back
# afterwards: rehearsing them is not the point, and their guards would fail.
run install-target pnpm add -D --save-exact --ignore-scripts "@awesome.me/webawesome@$version"
git checkout -q -- package.json pnpm-lock.yaml

pro=docs/node_modules/@awesome.me/webawesome-pro
mkdir -p "$pro"
cp -RL "$pro_src/." "$pro/"
cp -R "$free/dist/events/." "$pro/dist/events/"
cp -R "$free/dist/components/." "$pro/dist/components/"
# Pro-only is what neither Free manifest describes. Reading the pinned one too
# keeps a component the target removed from surviving through the old Pro one.
pro_only=$(node - "$pro/dist/custom-elements.json" "$free/dist/custom-elements.json" "$work/$version-pinned-free.json" <<'JS'
const fs = require('node:fs');
const [proPath, ...freePaths] = process.argv.slice(2);
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const tags = (m) => (m.declarations ?? []).map((d) => d.tagName).filter(Boolean);
const pro = read(proPath);
const [target, pinned] = freePaths.map(read);
const free = [...target.modules, ...pinned.modules];
const freeTags = new Set(free.flatMap(tags));
const freeModules = new Set(free.map((m) => m.path));
const proOnly = pro.modules.filter(
  (m) => !freeModules.has(m.path) && !tags(m).some((t) => freeTags.has(t))
);
pro.modules = [...proOnly, ...target.modules];
fs.writeFileSync(proPath, JSON.stringify(pro));
console.log(new Set(proOnly.flatMap(tags)).size);
JS
)

for step in metadata templates skill-refs pro-shim; do
  run "$step" pnpm -s "generate:$step"
done
if grep -q 'Skipping metadata' "$work/$version-metadata.log"; then
  echo "Metadata was not regenerated, so this run proves nothing." >&2
  exit 1
fi

check() {
  local name=$1 log=$work/$version-$1.log
  shift
  if ! "$@" >"$log" 2>&1; then
    echo "FAIL  $name  ($log)"
    return 1
  fi
  if grep -q 'NOT verified' "$log"; then
    echo "NOT verified  $name  ($log)"
    return 1
  fi
  echo "pass  $name  ($log)"
}

echo "Free components at $version:"
pids=()
check typecheck pnpm -s typecheck:templates & pids+=($!)
check cem-sync pnpm -s validate:cem-sync & pids+=($!)
check unit-tests pnpm -s test --maxWorkers=50% & pids+=($!)
failed=0
for pid in "${pids[@]}"; do
  wait "$pid" || failed=1
done

pro_version=$(node -p "require('./$pro/package.json').version")
if [ "$pro_version" != "$version" ]; then
  echo "NOT verified  $pro_only Pro-only components: checked against Pro $pro_version, not $version"
fi
echo "Generated changes: git -C $copy diff --stat"
exit "$failed"
