# PR preview security

The [PR build](../.github/workflows/preview.yml) runs for same-repository pull requests into `main` with a read-only token, no Cloudflare secrets and no persisted checkout credentials. It builds the app and runs the Chromium conversion and mobile Help tests against local HTML. It uploads the generated site and the mobile Help evidence as separate artifacts.

The [deployment workflow](../.github/workflows/preview-deploy.yml) checks the successful source run, repository, open PR, current head SHA and named site artifact. An isolated job validates the archive and deploys its static files with trusted Wrangler configuration when Cloudflare credentials are configured. The deployment code comes from the trusted workflow revision.

After deployment, a separate read-only job checks that the public preview URL returns HTTP 200. A reporting job attaches this result to the PR commit under the name `PR preview browser tests`. Changes to the trusted deployment configuration take effect after merge into the default branch. Closing the PR triggers the [cleanup workflow](../.github/workflows/preview-cleanup.yml), which uses the trusted revision to delete its preview.

## Public browser checks

The header check verifies the language switch followed by Help, their localized names and tooltips, 44 × 44 px targets, a 20 px Help icon and an 8 px gap on narrow screens or coarse pointers (16 px otherwise). It also verifies that Escape closes Help and restores keyboard focus.

The trusted read-only check compares the served HTML with the SHA-256 of the uploaded document. Chromium, Firefox and WebKit use fresh profiles at 320, 390 and 1360 px to check Japanese and English, opening and closing Help, horizontal overflow, browser errors and unexpected network requests. See **PR preview browser tests** on the PR head commit and the linked Actions run. Failed browser cases save available screenshots for seven days. Trusted workflow changes apply to subsequent PRs after landing on the default branch.

## Close and retry

A same-repository PR closure triggers **PR preview closed** without credentials or checkout. **Cleanup PR preview** runs from the default branch. It verifies the PR, repository, base branch and head or merge commit, waits for the per-PR deployment queue, then checks the PR again before deleting only its preview. For an earlier missed event, select **Cleanup PR preview → Run workflow** on main and enter the closed PR number. Allow time for the original URL to return HTTP 404.
