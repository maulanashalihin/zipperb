# Changelog

## 0.1.0

First public release of Zipper B (formerly Bongkar): a preview-first macOS
archive utility built with Blood 0.0.25 and BloodHeroUI, GPL-3.0 licensed.

- Preview archive contents before extracting (double-click, drag & drop, or
  the Open archive picker); drop files or folders to pack them instead.
- Formats: ZIP, TAR, TAR.GZ/TGZ, and single-file GZ handled natively;
  RAR and 7Z via the system `bsdtar` (libarchive) fallback. Creates ZIP,
  TAR.GZ, and 7Z archives. Encrypted archives get a contextual password
  field only when one is actually needed.
- Headless CLI companion (`detect`, `list`, `extract`, `create`) with one
  JSON object on stdout and stable exit codes; passwords are read from the
  environment only, never from argv.
- Safety: zip-slip entry paths are rejected before anything is written,
  packing skips symlinks, and extraction destinations are uniquified so
  existing files are never overwritten.
- Published downloads are Apple Silicon builds, ad-hoc signed; see the
  Gatekeeper note in the README.
