#!/bin/zsh
# Build Bongkar.app (bundle with document types for Finder's "Open With").
# Usage: ./make-app.sh [install-dir]   (default: ~/Applications)
set -euo pipefail
cd "$(dirname "$0")"
APP_DIR="${1:-$HOME/Applications/Bongkar.app}"
APP="$APP_DIR"
echo "Building $APP"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp bongkar-desktop "$APP/Contents/MacOS/Bongkar"
chmod +x "$APP/Contents/MacOS/Bongkar"

python3 - "$APP" <<'PYEOF'
import plistlib, sys
from pathlib import Path

app = Path(sys.argv[1])
plist = {
    "CFBundleDevelopmentRegion": "en",
    "CFBundleDisplayName": "Bongkar",
    "CFBundleExecutable": "Bongkar",
    "CFBundleIdentifier": "com.bongkar.app",
    "CFBundleName": "Bongkar",
    "CFBundlePackageType": "APPL",
    "CFBundleShortVersionString": "0.1.0",
    "CFBundleVersion": "1",
    "CFBundleIconFile": "Bongkar",
    "LSMinimumSystemVersion": "11.0",
    "NSPrincipalClass": "NSApplication",
    "NSHighResolutionCapable": True,
    "UTExportedTypeDeclarations": [
        {"UTTypeIdentifier": "com.bongkar.tgz-archive",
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
         "LSItemContentTypes": ["public.tar-archive", "org.gnu.gnu-zip-archive", "com.bongkar.tgz-archive"],
         "CFBundleTypeExtensions": ["tar.gz", "tgz", "gz"]},
    ],
}
with open(app / "Contents" / "Info.plist", "wb") as f:
    plistlib.dump(plist, f)

# Icon: deep-red rounded tile with a white archive box (placeholder-grade).
from PIL import Image, ImageDraw

def draw_icon(size):
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    m = int(s * 0.04)
    d.rounded_rectangle([m, m, s - m, s - m], radius=int(s * 0.22), fill=(185, 28, 46, 255))
    # archive box glyph
    x0, x1 = int(s * 0.28), int(s * 0.72)
    y0, y1 = int(s * 0.30), int(s * 0.74)
    lw = max(2, int(s * 0.045))
    d.rounded_rectangle([x0, y0, x1, y1], radius=int(s * 0.06), outline=(255, 255, 255, 255), width=lw)
    d.line([x0, int(s * 0.44), x1, int(s * 0.44)], fill=(255, 255, 255, 255), width=lw)
    d.line([int(s * 0.42), int(s * 0.56), int(s * 0.58), int(s * 0.56)], fill=(255, 255, 255, 255), width=lw)
    return img.resize((size, size), Image.LANCZOS)

iconset = Path("/tmp/Bongkar.iconset")
iconset.mkdir(exist_ok=True)
for name, size in [("icon_16x16.png", 16), ("icon_16x16@2x.png", 32), ("icon_32x32.png", 32),
                   ("icon_32x32@2x.png", 64), ("icon_128x128.png", 128), ("icon_128x128@2x.png", 256),
                   ("icon_256x256.png", 256), ("icon_256x256@2x.png", 512), ("icon_512x512.png", 512),
                   ("icon_512x512@2x.png", 1024)]:
    draw_icon(size).save(iconset / name)
print("plist + iconset written")
PYEOF

iconutil -c icns /tmp/Bongkar.iconset -o "$APP/Contents/Resources/Bongkar.icns"
codesign --force --deep -s - "$APP" 2>&1 | tail -1 || echo "codesign skipped (unsigned bundle still launches locally)"
LSREGISTER=/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister
[ -x "$LSREGISTER" ] && "$LSREGISTER" -f "$APP" && echo "registered with LaunchServices"
echo "Installed: $APP"
echo "Test: open -a Bongkar <archive>"
