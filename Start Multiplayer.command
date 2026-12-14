#!/bin/zsh
cd "${0:A:h}"
NODE=$(command -v node || echo /Applications/ChatGPT.app/Contents/Resources/node)
if [[ ! -x "$NODE" ]]; then echo "Install Node.js 24 to start the local game."; exit 1; fi
"$NODE" server/local.mjs &
pid=$!
trap 'kill $pid 2>/dev/null' EXIT
sleep 1
open http://127.0.0.1:8787/
wait $pid
