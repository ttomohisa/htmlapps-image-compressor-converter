# Changelog

## 1.2.2 - 2026-12-31

- On phones, completion messages appear below the header, clear of the comparison, image picker and save controls. Switching languages dismisses the current message. A running batch reports its result in the new language.
- The preview and file list identify results made with earlier settings. **Done** keeps the previously generated file available for saving until you compress or convert again.
- Help now shows where to edit filenames, save checked images to a ZIP, remove an image and apply settings in Japanese and English.
- Unreadable images have a placeholder in the file list. Close buttons, zoom controls and the mobile action bar have accessible names in the selected language.

## 1.2.1 - 2026-12-26

- Distinguish batch and overall counts, select a single new result after a failed selection, and show keyboard focus on comparison controls.
- Add the offline source address to **About this app** and a **Copy version info** action with a manual fallback when clipboard access is denied.

## 1.2.0 - 2026-11-27

- Filter the image list to results over their own size limit and see the excess without altering ZIP contents. Compression settings can apply either automatic or manual conversion to just the previewed image, preserving the rest of the batch.
- Adding images now starts compression on your device. Later imports compress only the new images and preserve previous results. Turn off **Compress on import** to adjust settings before starting.
- The preview and its save action open beside the file list on desktop and above it on phones. Batch save and checked ZIP controls are grouped with the list. Purpose presets, size limits and manual conversion are available in compression settings.
- Fixed keyboard activation of the folder picker. Enter and Space now open the picker of the focused control.
- Format comparison applies the current size limit and source-retention settings. Selecting a card uses the measured result. Changing conversion settings clears stale cards.
- Automatic compression respects the quality ceiling during size searches, offers the closest visual match if no candidate meets the quality threshold, and falls back to JPEG or transparent PNG when WebP encoding is unavailable.
- Added **View results** to the mobile action bar. After a mixed batch it opens an available output, even if the selected image failed.
- Batch completion and cancellation now report how many images succeeded and failed. The image list shows failures alongside the size savings.
- Fixed the Before / After divider in both previews. The original appears on the left and the output on the right.
- Automatic format comparison detects even a single translucent pixel and offers PNG and supported WebP for transparent images. Retained originals use the detected file extension and show a reminder that their existing metadata, including location, is preserved.
- The Web assets ZIP and copied `<picture>` markup use the edited filename and output dimensions. Renamed files with spaces or non-ASCII characters can be referenced by the packaged snippet.
- Shortened Help to three device-specific steps with expandable tips. The header describes batch compression, resizing and conversion. The drop arrow points down, and the header and footer align with the loaded image workspace.
- Replaced the Start screen headline with a short description above the image picker. The local-processing badge is visible on desktop and hidden on mobile.
- Removed the header version badge. Version, license and UTC build time are under **App information** in Help. The desktop footer shows the version, license and repository link. Phones, including in landscape, hide the footer and drag-and-drop prompt; file selection remains available.
- Added automatic GitHub Releases for version increases on `main`, with direct downloads of the verified standalone HTML and its self-extracting variant.

## 1.1.2 - 2026-10-10

- Keep background pages still while native dialogs are open.
- Keep Help Close visible and its final content reachable in short/narrow viewports.
- Wrap narrow title/version text while preserving header actions.
- Keep narrow Viewer controls and Export code inside their dialog widths; let confirmation content scroll below its fixed header.
- Add responsive layout contracts to all canonical artifact checks; preserve image processing and existing settings behavior.

## 1.1.1 - 2026-10-06

- Localized the header Help accessible name and tooltip when switching languages.
- Added meaningful target-language accessible names and tooltips to the existing `EN` / `JA` switch.
- Preserved the existing local-processing badges and updated the canonical patch version once.
- Added repeated language-switch regression coverage for header accessibility and version synchronization.

- Added per-image ZIP inclusion checkboxes, All / None, checked-output counts and a dedicated Save checked ZIP action, independent of preview and removal selection.
- Fixed duplicate ZIP paths from same-stem conversions or filename edits; deterministic numbered suffixes preserve every output and reserve intentionally named suffixes.
- Added source/root/readable/self-extract regression coverage for checked exports, output snapshots and exact ZIP entry bytes.

- Added confirmed removal of the selected image while preserving the rest of the batch and its outputs.
- Prevented delayed preview, comparison and export snippets from restoring removed or previously selected images.
- Added dependency-free regression tests for removal, resource cleanup, selection, filenames and ZIP content.

## 1.1.0 - 2026-08-25

- Redesigned the app into a purpose-first Start screen and three-column Workbench.
- Added Smart Optimize with local visual-difference scoring.
- Target-size mode now searches both quality and resolution.
- Added purpose-based presets, desktop clipboard paste, batch savings, and source retention when conversion would make the file larger.
- Added a clearer Before / After divider, amplified pixel-difference view, and 100–400% large preview with pan/pinch gestures.
- Added editable output filenames and a clearer Settings → Optimize → Save workflow.
- Moved Web / Developer tools into a dedicated Export dialog.
- Reworked the app icon, replaced purpose emoji with SVG icons, and fixed the help icon dot.
- Improved mobile behavior: settings close after conversion, and the fixed action bar uses “Smart変換”.
- Updated privacy wording to “Fully local processing” / “完全ローカル処理”.
- Refined the Start screen copy and device-specific image input guidance.
- Improved Windows PowerShell build compatibility by removing the `Get-FileHash` dependency from self-extract generation.

## 1.0 - 2026-08-15

- Initial release with conversion, resizing, quality/target-size controls, batch ZIP, format comparison, Base64/snippets and mobile app-like UI.
