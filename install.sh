#!/bin/sh
# Zipper B installer — macOS (Apple Silicon) only.
# Downloads the published GitHub release, verifies its SHA-256 checksum,
# installs Zipper B.app to /Applications, clears quarantine, and links the
# zipperb CLI into ~/.local/bin.
set -eu

REPO="maulanashalihin/zipperb"
TAG="${ZIPPERB_VERSION:-v0.1.0}"
VER="${TAG#v}"
ASSET="ZipperB-${VER}-macOS-arm64.zip"
BASE="https://github.com/${REPO}/releases/download/${TAG}"
APP_NAME="Zipper B.app"
TARGET="/Applications/${APP_NAME}"

say() { printf '%s\n' "[zipperb] $*"; }
die() { printf '%s\n' "[zipperb] error: $*" >&2; exit 1; }

[ "$(uname -s)" = "Darwin" ] || die "Zipper B is for macOS only (found $(uname -s))."
[ "$(uname -m)" = "arm64" ] || die "Zipper B requires Apple Silicon (found $(uname -m)); Intel Macs are not supported by this build."

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT INT TERM

say "downloading ${ASSET} (${TAG})..."
curl -fsSL -o "${WORK}/${ASSET}" "${BASE}/${ASSET}"
curl -fsSL -o "${WORK}/SHA256SUMS" "${BASE}/SHA256SUMS"

say "verifying checksum..."
EXPECTED="$(awk -v a="$ASSET" '$2 == a {print $1}' "${WORK}/SHA256SUMS")"
[ -n "$EXPECTED" ] || die "no checksum entry for ${ASSET} in SHA256SUMS"
ACTUAL="$(shasum -a 256 "${WORK}/${ASSET}" | awk '{print $1}')"
[ "$EXPECTED" = "$ACTUAL" ] || die "checksum mismatch (expected ${EXPECTED}, got ${ACTUAL}) — refusing to install"

say "extracting..."
EXTRACT="${WORK}/extract"
mkdir -p "$EXTRACT"
ditto -x -k "${WORK}/${ASSET}" "$EXTRACT"
SRC="${EXTRACT}/${APP_NAME}"
[ -d "$SRC" ] || die "unexpected archive layout: ${APP_NAME} not found after extraction"

# Quit a running instance so the bundle can be replaced cleanly.
pkill -f "Zipper B.app/Contents/MacOS" >/dev/null 2>&1 || true

SUDO=""
[ -w /Applications ] || SUDO="sudo"
say "installing to ${TARGET}..."
# shellcheck disable=SC2086
$SUDO rm -rf "$TARGET"
# shellcheck disable=SC2086
$SUDO ditto "$SRC" "$TARGET"

xattr -dr com.apple.quarantine "$TARGET" >/dev/null 2>&1 || \
  # shellcheck disable=SC2086
  $SUDO xattr -dr com.apple.quarantine "$TARGET" >/dev/null 2>&1 || true

LSREG="/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister"
[ -x "$LSREG" ] && "$LSREG" -f "$TARGET" >/dev/null 2>&1 || true

if [ -x "${SRC}/Contents/MacOS/zipperb" ]; then
  mkdir -p "${HOME}/.local/bin"
  ln -sf "$TARGET/Contents/MacOS/zipperb" "${HOME}/.local/bin/zipperb"
  say "CLI linked: ~/.local/bin/zipperb"
  case ":${PATH}:" in
    *":${HOME}/.local/bin:"*) ;;
    *) say "note: add ~/.local/bin to your PATH (e.g. echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.zprofile)" ;;
  esac
fi

say "installed Zipper B ${TAG} to ${TARGET}"
say "open it with: open -a \"Zipper B\""
say "tip: to make it the default for archives, right-click a .zip in Finder -> Get Info -> Open with -> Zipper B -> Change All"
