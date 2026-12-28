# Security

## Reporting a vulnerability

Please report security problems privately through GitHub's
[private vulnerability reporting](https://github.com/maulanashalihin/zipperb/security/advisories/new)
for this repository. Do not open a public issue for an unpatched vulnerability.

Include what you found, how to reproduce it, and the version you tested
(`Zipper B` app or `zipperb` CLI, and the commit or release).

## Scope notes

- Zipper B is built with Blood, which is early pre-alpha. Its cryptography
  and TLS are unaudited; Zipper B does not rely on them for archive handling.
- Archive entry names are validated before extraction (absolute paths,
  `..` traversal, backslash and drive-prefix tricks are rejected), and
  extraction destinations are never overwritten. Reports that bypass these
  checks are especially welcome.
- RAR/7Z support shells out to the system `bsdtar` (libarchive) at runtime;
  it is not bundled with the app.
