# Reviewing a change

Use fictional examples in tests, bug reports and screenshots. Do not include actual working files or private correspondence.

## Reproduce the build

1. Use Node.js 18 or later in the project folder.
2. Run `node build.mjs` followed by `node --test`. No install step is necessary.
3. Run `node examples/summary.mjs` to exercise the reporting module outside the browser.
4. Open the rebuilt `dist/index.html` offline. Compare a narrow phone screen and a laptop. Use a keyboard to open a report and close it with Escape.

## Check the reporting rules

- Try an unconfirmed date, a zero count and a missing count.
- Confirm drafts are excluded from reviewed reports. Review a draft, edit it and make sure it needs another review.
- Check the year and region filters against both exports. Inspect whether estimate flags and missing headcounts are preserved.
- Save a working file with one draft and one reviewed record. Reopen with and without retaining review decisions. Verify that the examples remain separate.
- Record the browser, actions, expected result and actual result for any problem. Add a test with the smallest useful fictional example for each data issue you fix.

## Propose a change

Open an issue describing the reporting problem and a fictional example. For a code change, create a branch and open a pull request. Describe what changed, include the test results and rebuild the standalone file when the source changes. Highlight any change to existing working files or public exports.

Keep real data, internal materials, working files and personal documents out of the repository. Check all examples and screenshots for identifying details before posting.
