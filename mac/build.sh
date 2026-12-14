#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
app=build/Mikan.app
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp -R docs "$app/Contents/Resources/"
cat > "$app/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>io.github.stefanie781.mikan</string>
<key>CFBundleExecutable</key><string>Mikan</string>
<key>CFBundleName</key><string>Mikan</string>
<key>CFBundleVersion</key><string>11</string>
<key>CFBundleShortVersionString</key><string>1.7.1</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>NSInputMonitoringUsageDescription</key><string>在其他应用中按键时点亮小橘的对应键帽。仅本机显示，不保存按键历史。</string>
<key>LSUIElement</key><true/>
<key>LSMinimumSystemVersion</key><string>13.0</string>
</dict></plist>
PLIST
swiftc -module-cache-path build/cache -target "$(uname -m)-apple-macos13.0" -O mac/main.swift -o "$app/Contents/MacOS/Mikan"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
ditto -c -k --keepParent "$app" build/Mikan-macOS-$(uname -m).zip
