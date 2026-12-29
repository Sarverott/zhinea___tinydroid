#!/bin/bash
# unpack.sh <tinydroid-linux-x86_64.tar.xz> <folder>: the package of dist.sh, made ready for a place that nobody can write to, with what starts it (start.sh)
set -e
T=$(realpath "$1"); D=$(realpath -m "$2"); cd "$(dirname "$0")"; mkdir -p "$D"; tar -xJf "$T" -C "$D" --strip-components=1
# the program puts its version into the image when it starts for the first time, and ends if it can't (host/src/own.rs). So it starts here once
S=$(mktemp -d); trap 'rm -rf "$S"' EXIT; "$D/tinydroid" --data "$S" --no-adb --no-stats --script "wait 100" > "$S/log" 2>&1 || { cat "$S/log"; exit 1; }
[ -f "$D/image/system/etc/tinydroid.version" ] || { echo "the image has no version"; exit 1; }
# the data lies elsewhere
rm -rf "$D/storage"; install -m 755 start.sh "$D/start"
