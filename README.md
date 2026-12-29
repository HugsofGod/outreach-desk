# Outreach Desk

An offline register for volunteer groups that need to count attendance, service contacts and volunteer shifts separately. One file runs in a modern browser. No sign-in, server, database, analytics or network connection is needed.

**Version 0.1.0** uses six fictional example reports. The reporting functions also run on their own in JavaScript projects. See the [integration guide](DATA.md) and [example script](examples/summary.mjs).

## Try it in a minute

1. Open [dist/index.html](dist/index.html) on GitHub and choose **Download raw file**. Open the downloaded HTML file in a full browser. The file works offline.
2. The register starts with six examples. Four are reviewed. Together they show 369 attendances and 41 volunteer shifts.
3. Open **Reading club launch**. Read the fictional account, tick the review box and select **Mark reviewed**. Check **Summary**. The totals should become 445 attendances and 49 volunteer shifts across five reviewed events.
4. Use **Export** to inspect a spreadsheet or copy the JSON. Changing the reviewed event and saving it as a draft removes it from these totals until it is reviewed again.
5. Select **Use my reports** for a separate empty workspace. **New report** always creates an entry there. Switching between workspaces keeps both intact until you close or reload the tab.

## Keep a working copy

**This app has no autosave.** In **Files**, choose **Save working file** and verify the file in your downloads before leaving. Mobile browsers may discard a background tab. Save again after each important change. Use **Open working file** next time. Opening a file replaces the current workspace after confirmation. Make a copy first.

If downloads are unavailable, **Copy working data** selects the JSON text. Copy all the text into a private plain-text file. **Paste working data** restores it. Imported records return to draft unless you explicitly trust the previous review decisions. The working file is unencrypted and contains every entry, including drafts.

## Review and share

- Record only aggregate information about an event. Omit names of individuals, contact details, personal stories that identify people, medical records, images and private links. A basic check for common email, link and phone patterns can miss sensitive information. The reviewer must read all fields.
- One person attending a single event counts once, even if they used several services. Count each service separately. A returning visitor can contribute to attendance at another event. The total cannot measure unique individuals across events.
- Enter zero for a confirmed absence. Leave missing figures blank. Select **Estimated** when the attendance comes from an estimate. An unconfirmed date remains outside individual year filters.
- Check **Summary** for the complete breakdown by programme and region. The register chart shows up to three programmes by attendance.
- Select **Export** to download or copy only the reviewed records that match your filters. CSV is for spreadsheets. JSON is for other software. Neither reopens as an editable working file. **Print** uses the device's print dialog, which may offer Save as PDF.
- Review is a human decision that anyone with the file can change. This tool has no reviewer authentication, encryption or audit log. It does not send data to a website. Keep files out of publicly synced folders and inspect the final output before sharing.

## Developer quick start

Use Node.js 18 or newer. The app has no package dependencies.

```sh
node build.mjs
node --test
node examples/summary.mjs
```

The build assembles the readable source files into `dist/index.html`. Edit `src/page.html`, `src/style.css` or `src/app.js` and rebuild. The independent ES module [src/core.js](src/core.js) provides the validation, filter, aggregation and export functions. The included [summary example](examples/summary.mjs) runs without a browser.

See [DATA.md](DATA.md) for formats and [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution guide.

## Licence

Outreach Desk is available under the [MIT licence](LICENSE).
