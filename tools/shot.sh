#!/bin/sh
# usage: tools/shot.sh <path> <out.png> [width] [height]
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --hide-scrollbars --virtual-time-budget=6000 --window-size=${3:-1440},${4:-4000} --screenshot="$2" "http://127.0.0.1:8765/$1" 2>/dev/null
