#!/bin/bash
# flatpak.sh <tinydroid-linux-x86_64.tar.xz> <out.flatpak>: the package of dist.sh as a Flatpak in one file, which people install without a store. It needs flatpak, and librsvg2-common to look at the icon.
# This is not what Flathub wants: a package there is built from the source code, by a manifest that somebody has written by hand (docs/building.md).
set -e
T=$(realpath "$1"); O=$(realpath -m "$2"); cd "$(dirname "$0")/.."; N=io.github.zhinea.tinydroid; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; F=$W/app/files
# (what "flatpak build-init" makes, which wants the whole SDK for it)
V=x86_64/26.08; mkdir -p "$F" "$W/app/var"; printf '%s\n' "[Application]" "name=$N" "runtime=org.freedesktop.Platform/$V" "sdk=org.freedesktop.Sdk/$V" > "$W/app/metadata"
bash tools/linux/unpack.sh "$T" "$F/tinydroid"
mkdir -p "$F/bin"; ln -s ../tinydroid/start "$F/bin/tinydroid"
install -Dm 644 -t "$F/share/applications" tools/linux/$N.desktop; install -Dm 644 -t "$F/share/metainfo" tools/linux/$N.metainfo.xml
install -Dm 644 assets/mascot.svg "$F/share/icons/hicolor/scalable/apps/$N.svg"; install -Dm 644 -t "$F/share/licenses/$N" LICENSE NOTICE
# x11 and ipc: the window. pulseaudio: sound. network: adb connects, apps have it, and the browser outside can show the screen. dri: the graphics card for games. No files of the user: they come in through the page
flatpak build-finish "$W/app" --command=tinydroid --socket=x11 --share=ipc --socket=pulseaudio --share=network --device=dri
flatpak build-export --arch=x86_64 "$W/repo" "$W/app" stable > /dev/null
flatpak build-bundle --arch=x86_64 --runtime-repo=https://dl.flathub.org/repo/flathub.flatpakrepo "$W/repo" "$O" $N stable; ls -la "$O"
