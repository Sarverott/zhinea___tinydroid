#!/bin/bash
# start.sh [options]: starts Tinydroid out of a package that nobody can write to (AppImage, Flatpak), so the data lies in the home folder of the user. With options it is the program that
# docs/usage.md describes. Without any, from an icon for example, it opens its window. Where there is no display for one, the screen is a page in the browser, and apps may use the network there as well.
here=$(dirname "$(readlink -f "$0")"); data=${XDG_DATA_HOME:-$HOME/.local/share}/tinydroid; mkdir -p "$data"
[ $# = 0 ] || exec "$here/tinydroid" --data "$data" "$@"
[ -z "$DISPLAY" ] || exec "$here/tinydroid" --data "$data"
port=8080
# is it Tinydroid that answers there, and not something else?
answers() { { exec 3<>/dev/tcp/127.0.0.1/$port && printf 'GET / HTTP/1.1\r\nHost: localhost:%s\r\nConnection: close\r\n\r\n' $port >&3 && timeout 2 head -c 400 <&3 | grep -aq '<title>Tinydroid<'; } 2> /dev/null; }
# (one that runs already is shown again, because there is only one on a computer)
show() { xdg-open "http://localhost:$port/" > /dev/null 2>&1; }
if (answers); then show; exit; fi
(for _ in {1..50}; do sleep .2; if (answers); then show; break; fi; done) &
echo "Tinydroid runs as long as this window is open. Its screen is a page in the browser:"
"$here/tinydroid" --data "$data" --serve $port --net; code=$?
[ $code = 0 ] || [ ! -t 0 ] || read -rp "Tinydroid has ended (code $code). Press Enter to close this window. "
exit $code
