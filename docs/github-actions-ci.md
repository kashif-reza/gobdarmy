# GitHub Actions CI — Issue #26

Status: **prepared, not active yet.** The Muse GitHub integration can create the
feature branch and ordinary files, but GitHub returned
`403 Resource not accessible by integration` for both attempts to write
`.github/workflows/ci.yml`. The integration does not currently have the
GitHub App **Workflows** write permission for this repository.

## Verified locally on main `b9f85a6`

The exact commands intended for CI pass locally:

```bash
npm ci
npm run typecheck
npm test        # 3 files, 9 tests passed
npm run build
```

`package.json` already defines `typecheck`, `test`, and `build`, and
`package-lock.json` is present for reproducible `npm ci` installs.
Node.js 22 is selected because Vitest 5 requires Node `^22.12.0 || ^24.0.0 || >=26.0.0`.

## Owner step to activate CI

On branch `ci/github-actions-issue-26`, use GitHub **Add file → Create new file**,
enter the path `.github/workflows/ci.yml`, paste the YAML below, and commit it
directly to that branch. Alternatively, grant the Muse GitHub App the
**Workflows: Read and write** repository permission and ask for the push to be retried.

```yaml
name: CI

on:
  pull_request:
  push:
    branches:
      - main

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  check:
    name: Typecheck, test and build
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - name: Check out repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Typecheck
        run: npm run typecheck

      - name: Test
        run: npm test

      - name: Build
        run: npm run build
```

After that commit, the draft PR should show the **CI / Typecheck, test and build**
check. Do not merge until the check is green and the owner gives final approval.
If no check starts, verify **Settings → Actions → General** allows GitHub Actions
for this repository.
