#!/bin/zsh
# Build Zipper B.app (bundle with document types for Finder's "Open With").
# Usage: ./make-app.sh [install-dir]   (default: ~/Applications)
set -euo pipefail
cd "$(dirname "$0")"
APP_DIR="${1:-$HOME/Applications/Zipper B.app}"
APP="$APP_DIR"
echo "Building $APP"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp bongkar-desktop "$APP/Contents/MacOS/Zipper B"
chmod +x "$APP/Contents/MacOS/Zipper B"
# Headless CLI companion (optional; build with: blood build bongkar.cli.main -o zipperb)
if [ -f zipperb ]; then cp zipperb "$APP/Contents/MacOS/zipperb"; chmod +x "$APP/Contents/MacOS/zipperb"; fi

python3 - "$APP" <<'PYEOF'
import plistlib, sys
from pathlib import Path

app = Path(sys.argv[1])
plist = {
    "CFBundleDevelopmentRegion": "en",
    "CFBundleDisplayName": "Zipper B",
    "CFBundleExecutable": "Zipper B",
    "CFBundleIdentifier": "com.zipperb.app",
    "CFBundleName": "Zipper B",
    "CFBundlePackageType": "APPL",
    "CFBundleShortVersionString": "0.1.0",
    "CFBundleVersion": "1",
    "CFBundleIconFile": "Zipper B",
    "LSMinimumSystemVersion": "11.0",
    "NSPrincipalClass": "NSApplication",
    "NSHighResolutionCapable": True,
    "UTExportedTypeDeclarations": [
        {"UTTypeIdentifier": "com.zipperb.tgz-archive",
         "UTTypeDescription": "TGZ Archive",
         "UTTypeConformsTo": ["org.gnu.gnu-zip-archive"],
         "UTTypeTagSpecification": {"public.filename-extension": ["tgz"]}},
    ],
    "CFBundleDocumentTypes": [
        {"CFBundleTypeName": "ZIP Archive", "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Alternate",
         "LSItemContentTypes": ["public.zip-archive"], "CFBundleTypeExtensions": ["zip"]},
        {"CFBundleTypeName": "RAR Archive", "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Alternate",
         "LSItemContentTypes": ["com.rarlab.rar-archive"], "CFBundleTypeExtensions": ["rar"]},
        {"CFBundleTypeName": "7Z Archive", "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Alternate",
         "LSItemContentTypes": ["org.7-zip.7-zip-archive"], "CFBundleTypeExtensions": ["7z"]},
        {"CFBundleTypeName": "TAR Archive", "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Alternate",
         "LSItemContentTypes": ["public.tar-archive"], "CFBundleTypeExtensions": ["tar"]},
        {"CFBundleTypeName": "TAR.GZ Archive", "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Alternate",
         "LSItemContentTypes": ["public.tar-archive", "org.gnu.gnu-zip-archive", "com.zipperb.tgz-archive"],
         "CFBundleTypeExtensions": ["tar.gz", "tgz", "gz"]},
    ],
}
with open(app / "Contents" / "Info.plist", "wb") as f:
    plistlib.dump(plist, f)

# Icon: Bediz-drawn cropped macro zipper, half-open (brand/bongkar-zipper-diag-v7.png, 1024).
# Regenerate with: cd brand && node logo-v7.mjs
from PIL import Image

_icon_base = Image.open("brand/bongkar-zipper-diag-v7.png").convert("RGBA")

def draw_icon(size):
    return _icon_base.resize((size, size), Image.LANCZOS)

iconset = Path("/tmp/ZipperB.iconset")
iconset.mkdir(exist_ok=True)
for name, size in [("icon_16x16.png", 16), ("icon_16x16@2x.png", 32), ("icon_32x32.png", 32),
                   ("icon_32x32@2x.png", 64), ("icon_128x128.png", 128), ("icon_128x128@2x.png", 256),
                   ("icon_256x256.png", 256), ("icon_256x256@2x.png", 512), ("icon_512x512.png", 512),
                   ("icon_512x512@2x.png", 1024)]:
    draw_icon(size).save(iconset / name)
print("plist + iconset written")
PYEOF

iconutil -c icns /tmp/ZipperB.iconset -o "$APP/Contents/Resources/Zipper B.icns"
codesign --force --deep -s - "$APP" 2>&1 | tail -1 || echo "codesign skipped (unsigned bundle still launches locally)"
LSREGISTER=/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister
[ -x "$LSREGISTER" ] && "$LSREGISTER" -f "$APP" && echo "registered with LaunchServices"
echo "Installed: $APP"
echo "Test: open -a \"Zipper B\" <archive>"
