# Obsidian Clip

Select text in any app → save it into Obsidian. A standalone rewrite of the official [Obsidian extension](https://github.com/pilotmoon/PopClip-Extensions/tree/13b033df5bb06914c783ed53f5cd9f8844d32ac3/source/Obsidian.popclipext) (TypeScript plus build tooling) as a single-file `Config.js` extension.

## Why this fork

The official extension can only append to the daily note or to one fixed note, and it decides the new file name itself. This version:

| Official | This fork |
| --- | --- |
| Daily note or a single fixed note | Three modes: new note from template, append to a note, append to the daily note |
| No control over the file name | File name and folder both accept time tokens, e.g. `{{date:YYYYMMDDHHmmss}}` |
| English UI, upstream identifier | Own identifier, so it can live next to the official extension |
| Content `+` becomes a space (`URLSearchParams` plus a global `replace`) | Each parameter is encoded with `encodeURIComponent`, so `+`, `&`, `#`, `%` survive |
| "Create new file" and "Under Heading" can be set together ambiguously | The `heading` parameter is only sent in append and daily modes |

## Requirements

- [PopClip](https://pilotmoon.com/popclip/) 4688 or newer.
- [Obsidian](https://obsidian.md/) with the **Advanced URI** community plugin installed and enabled.
- The built-in **Daily Notes** plugin for the daily-note mode.
- For source links when capturing inside **Yab**, macOS must allow PopClip to control Yab once (`tell application id "dev.serafim.fast"`).

## Install

Drag the folder into PopClip, or double-click it:

```text
obsidian-clip/Obsidian Clip.popclipext
```

## Configuration

| Option | Meaning |
| --- | --- |
| Vault Name | Obsidian vault name, required, default `Zettel`. |
| Write Mode | `New note from template` / `Append to note` / `Append to daily note`, default new. |
| Folder for New Notes | New-note mode only, default `01-Fleeting Notes`; blank writes to the vault root; nested folders are created automatically. |
| File Name Template | New-note mode only, default `{{date:YYYYMMDDHHmmss}}`. |
| Note Path | Required in append mode; `.md` optional, e.g. `Inbox` or `Journal/{{date:YYYY-MM-DD}}`. |
| Under Heading | Append and daily modes only; the heading must already exist in the note or daily template. Blank appends to the end. |
| Include Source Link | Append a Markdown link to the source page when capturing from a browser. On by default. |
| Bullet Item | Prefix the capture with `- `. On by default; skipped when the selection already starts with a heading, quote, list, table or code block. |
| Include Timestamp | Prefix `HH:mm`, e.g. `- 19:15 text`. Off by default. |
| Show Debug Info | Show the generated URI plus the source URL, title and app PopClip captured. Use it when a source link is missing. |

## Tokens

Tokens work in File Name Template, Folder for New Notes and Note Path.

| Token | Result |
| --- | --- |
| `{{date}}` | `2026-12-11` |
| `{{time}}` | `19:15` |
| `{{datetime}}` | `2026-12-11 19:15:30` |
| `{{date:YYYYMMDDHHmmss}}` | `20261211191530`; any format after the colon |
| `{{YYYY}}` `{{YY}}` `{{MM}}` `{{M}}` `{{DD}}` `{{D}}` | year, month, day |
| `{{HH}}` `{{H}}` `{{mm}}` `{{m}}` `{{ss}}` `{{s}}` `{{SSS}}` | hour, minute, second, millisecond |
| `{{dddd}}` | `Thursday` |
| `{{title}}` | First line of the selection, markdown markers stripped, max 40 characters |
| `{{rand}}` / `{{rand:6}}` | Random lowercase alphanumeric suffix, 4 characters by default |

Date format tokens: `YYYY YY MM M DD D HH H mm m ss s SSS dddd`. Unknown tokens are left untouched.

## Three useful setups

1. **Fleeting inbox (default)** — Write Mode `New note from template`, folder `01-Fleeting Notes`, template `{{date:YYYYMMDDHHmmss}}`. Every capture becomes its own timestamped note.
2. **Monthly archive** — folder `01-Fleeting Notes/{{YYYY-MM}}`, same template.
3. **Append to that day's log** — Write Mode `Append to note`, Note Path `05-Output Workspaces/Logs/{{date:YYYY}}/{{date:YYYY-MM-DD}}`.

## Notes

- A source link is only added when a page URL is known. PopClip supplies it for the browsers it recognises (Safari, Chrome, Edge, Brave, Arc, Firefox …). For **Yab**, which PopClip does not recognise, the extension asks Yab itself via AppleScript for the active tab's URL and title — that is why the extension declares the `script` entitlement, and why macOS asks once whether PopClip may control Yab. In other apps (Obsidian, PDF viewers, chat apps, terminals) there is no page URL, so nothing is appended. `Show Debug Info` reports which path was used: `url=popclip`, `url=yab` or `url=no`.
- In new-note mode, if the target name already exists, Advanced URI writes `name 1.md`, `name 2.md`, … (up to 99) instead of overwriting.
- `Under Heading` has no effect in new-note mode: the heading does not exist in the new file, and Advanced URI ignores the parameter.
- A wrong vault name or note path fails silently; Advanced URI only shows a notice, and notices need Obsidian in the foreground. Double-check the path the first time.
- The extension talks to Obsidian through `obsidian://advanced-uri`. It does not read the vault folder or use the network.

## Verify

```sh
node --check "obsidian-clip/Obsidian Clip.popclipext/Config.js"
```

After changing options, capture once from a browser and confirm the note landed in the expected path.
