#!/bin/bash
# appimage.sh <tinydroid-linux-x86_64.tar.xz> <out.AppImage>: the package of dist.sh as one file that needs no unpacking. It needs mksquashfs (squashfs-tools).
# An AppImage is a small program that shows the files behind it as a folder, and those files, compressed. That program is the runtime of the AppImage project, checked by its hash.
set -e
T=$(realpath "$1"); O=$(realpath -m "$2"); cd "$(dirname "$0")/.."; R=target/appimage-runtime-20251108; N=io.github.zhinea.tinydroid
H=2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d
echo "$H  $R" | sha256sum -c > /dev/null 2>&1 || { mkdir -p target; curl -fsSL --retry 6 -o $R https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-x86_64; echo "$H  $R" | sha256sum -c --quiet; }
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; D=$W/app; bash tools/linux/unpack.sh "$T" "$D"
ln -s start "$D/AppRun"; cp tools/linux/$N.desktop "$D/"; cp assets/mascot.svg "$D/$N.svg"; ln -s $N.svg "$D/.DirIcon"; install -Dm 644 -t "$D/usr/share/metainfo" tools/linux/$N.metainfo.xml; install -Dm 644 -t "$D/usr/share/licenses" tools/linux/LGPL-2.1.txt
mksquashfs "$D" "$W/files" -root-owned -noappend -comp zstd -Xcompression-level 19 -b 128K -quiet -no-progress
cat $R "$W/files" > "$O"; chmod 755 "$O"; ls -la "$O"
