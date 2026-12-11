// #popclip
// name: Obsidian Clip
// identifier: com.aber.popclip.extension.obsidian-clip
// description: Save the selection to Obsidian, with templated file names and note, folder or daily destinations.
// icon: iconify:simple-icons:obsidian
// popclipVersion: 4688
// entitlements: [script]

// Derived from pilotmoon's Obsidian extension (MIT), reworked for templated
// file names and folder / note / daily destinations.

const YAB_BUNDLE_ID = "dev.serafim.fast";
const YAB_TAB_SCRIPT = `tell application id "${YAB_BUNDLE_ID}"
  set theTab to active tab of front window
  return (URL of theTab) & linefeed & (title of theTab)
end tell`;

const DEFAULT_NAME_TEMPLATE = "{{date:YYYYMMDDHHmmss}}";
const MAX_NAME_LENGTH = 80;
const INVALID_PATH_CHARS = /[\\/:*?"<>|#^[\]]/g;
const RANDOM_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DATE_TOKENS = {
  YYYY: (date) => String(date.getFullYear()),
  YY: (date) => String(date.getFullYear()).slice(-2),
  MM: (date) => pad(date.getMonth() + 1),
  M: (date) => String(date.getMonth() + 1),
  DD: (date) => pad(date.getDate()),
  D: (date) => String(date.getDate()),
  HH: (date) => pad(date.getHours()),
  H: (date) => String(date.getHours()),
  mm: (date) => pad(date.getMinutes()),
  m: (date) => String(date.getMinutes()),
  ss: (date) => pad(date.getSeconds()),
  s: (date) => String(date.getSeconds()),
  SSS: (date) => pad(date.getMilliseconds(), 3),
  dddd: (date) => WEEKDAYS[date.getDay()],
};

const DATE_FORMAT_REGEX = new RegExp(
  Object.keys(DATE_TOKENS)
    .sort((a, b) => b.length - a.length)
    .join("|"),
  "g",
);

const TOKEN_REGEX = /\{\{\s*([^{}]+?)\s*\}\}/g;
const BLOCK_MARKER = /^(?:#{1,6}\s|>|[-*+]\s|\d+[.)]\s|```|\||:::)/;
const RANDOM_TOKEN_REGEX = /^rand:(\d{1,2})$/i;

function pad(value, width) {
  const size = width === undefined ? 2 : width;
  return String(value).padStart(size, "0");
}

function formatDate(date, pattern) {
  return String(pattern).replace(DATE_FORMAT_REGEX, (token) => DATE_TOKENS[token](date));
}

function formatTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function randomToken(length) {
  let out = "";
  for (let index = 0; index < length; index += 1) {
    out += RANDOM_ALPHABET[Math.floor(Math.random() * RANDOM_ALPHABET.length)];
  }
  return out;
}

function collapseWhitespace(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

// PopClip usually passes real booleans, but treat "false" / "0" / "no" and a
// missing value (option never touched) as the fallback says.
function optionBool(value, fallback) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  if (typeof value === "boolean") {
    return value;
  }
  return !/^(?:false|0|no|off)$/i.test(String(value).trim());
}

// The first line of the selection, stripped of markdown markers, as a name.
function titleToken(text) {
  const firstLine = String(text || "")
    .split("\n")
    .map((line) => collapseWhitespace(line))
    .find((line) => line.length > 0);

  if (!firstLine) {
    return "";
  }

  return firstLine
    .replace(/^[#>*+\-\s[\]()]+/u, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/gu, "$1")
    .replace(/[\\/]/g, "-")
    .slice(0, 40)
    .trim();
}

// Resolves one {{...}} token; returns undefined to leave it untouched.
function resolveToken(raw, now, title) {
  const value = String(raw).trim();
  const lower = value.toLowerCase();

  if (lower.startsWith("date:")) {
    return formatDate(now, value.slice(5));
  }
  if (lower === "date") {
    return formatDate(now, "YYYY-MM-DD");
  }
  if (lower === "time") {
    return formatTime(now);
  }
  if (lower === "datetime") {
    return formatDate(now, "YYYY-MM-DD HH:mm:ss");
  }
  if (lower === "title") {
    return titleToken(title);
  }
  if (lower === "rand") {
    return randomToken(4);
  }

  const randomMatch = RANDOM_TOKEN_REGEX.exec(value);
  if (randomMatch) {
    return randomToken(Number(randomMatch[1]));
  }

  // Any bare date pattern, e.g. {{YYYY-MM}} or {{HHmm}}.
  const formatted = formatDate(now, value);
  return formatted === value ? undefined : formatted;
}

function renderTemplate(template, now, title) {
  return String(template === undefined ? "" : template).replace(TOKEN_REGEX, (match, raw) => {
    const resolved = resolveToken(raw, now, title);
    return resolved === undefined ? match : resolved;
  });
}

function startsWithBlockMarker(text) {
  return BLOCK_MARKER.test(String(text || "").trimStart());
}

function sanitizeSegment(value) {
  return String(value || "")
    .replace(INVALID_PATH_CHARS, "-")
    .replace(/[\s-]{2,}/g, "-")
    .replace(/^[.\s-]+|[.\s-]+$/g, "")
    .slice(0, MAX_NAME_LENGTH);
}

// Renders a vault path: template tokens, then per-segment sanitizing.
function renderVaultPath(template, now, title) {
  const rendered = renderTemplate(template, now, title);

  return rendered
    .split("/")
    .map((segment) => sanitizeSegment(segment))
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");
}

function withMarkdownExtension(path) {
  return /\.md$/i.test(path) ? path : `${path}.md`;
}

function isSameUrl(a, b) {
  try {
    return new URL(a).href === new URL(b).href;
  } catch {
    return a === b;
  }
}

function buildCaptureText(text, options, sourceUrl, sourceTitle, selectedUrl, now) {
  let body = text;

  if (optionBool(options.sourceLink, true) && sourceUrl) {
    const link = `[${collapseWhitespace(sourceTitle) || "Source"}](${sourceUrl})`;
    body = selectedUrl && isSameUrl(selectedUrl, sourceUrl) ? link : `${body}\n${link}`;
  }

  // Selections that already start with a heading, quote, list or table marker
  // keep their own structure instead of getting a bullet prefix.
  const prefix = [];
  if (!startsWithBlockMarker(body)) {
    if (optionBool(options.bullet, true)) {
      prefix.push("-");
    }
    if (optionBool(options.includeTimestamp, false)) {
      prefix.push(formatTime(now));
    }
  }

  return prefix.length > 0 ? `${prefix.join(" ")} ${body}` : body;
}

function isYab(context) {
  if (!context) {
    return false;
  }

  return context.appIdentifier === YAB_BUNDLE_ID || context.appName === "Yab";
}

// PopClip only supplies a page URL for browsers it knows. Yab is Chromium-based
// but not one of them, so ask Yab for its active tab instead.
async function readYabTab() {
  try {
    const result = await $`osascript -e ${YAB_TAB_SCRIPT}`;
    const [url = "", title = ""] = String(result.stdout).trim().split("\n");
    return { url: url.trim(), title: title.trim() };
  } catch {
    // Yab not scriptable, or automation permission not granted yet.
    return { url: "", title: "" };
  }
}

function buildUri(params) {
  const query = params
    .filter((pair) => pair[1] !== undefined && pair[1] !== null && pair[1] !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return `obsidian://advanced-uri?${query}`;
}

exports.options = [
  {
    identifier: "vaultName",
    type: "string",
    label: "Vault Name",
    description: "Name of the Obsidian vault. Required, e.g. Zettel.",
    defaultValue: "Zettel",
  },
  {
    identifier: "targetHeading",
    type: "heading",
    label: "Destination",
  },
  {
    identifier: "target",
    type: "multiple",
    label: "Write Mode",
    values: ["new", "append", "daily"],
    valueLabels: ["New note from template", "Append to note", "Append to daily note"],
    defaultValue: "new",
    description: "New note uses File Name Template; append uses Note Path.",
  },
  {
    identifier: "folder",
    type: "string",
    label: "Folder for New Notes",
    description:
      "New-note mode only. Blank means vault root. Supports tokens, e.g. 01-Fleeting Notes/{{YYYY-MM}}; nested folders are created.",
    defaultValue: "01-Fleeting Notes",
  },
  {
    identifier: "nameTemplate",
    type: "string",
    label: "File Name Template",
    description:
      "New-note mode only. If the note already exists, Advanced URI adds 1, 2, ... instead of overwriting it; second precision keeps the list ordered.",
    defaultValue: DEFAULT_NAME_TEMPLATE,
  },
  {
    identifier: "notePath",
    type: "string",
    label: "Note Path",
    description:
      "Required in append mode, e.g. Journal/{{date:YYYY-MM-DD}}. The .md extension is optional.",
  },
  {
    identifier: "dailyHeading",
    type: "heading",
    label: "Content",
  },
  {
    identifier: "heading",
    type: "string",
    label: "Under Heading",
    description:
      "Append and daily modes only. The heading must already exist in the note or daily template; blank appends to the end of the note.",
  },
  {
    identifier: "sourceLink",
    type: "boolean",
    label: "Include Source Link",
    defaultValue: true,
    description:
      "Append a Markdown link to the source page when capturing from a browser.",
  },
  {
    identifier: "bullet",
    type: "boolean",
    label: "Bullet Item",
    defaultValue: true,
    description:
      'Prefix the capture with "- ". Skipped when the selection already starts with a heading, quote, list, table or code block.',
  },
  {
    identifier: "includeTimestamp",
    type: "boolean",
    label: "Include Timestamp",
    defaultValue: false,
    description: 'Prefix HH:mm, e.g. "- 19:15 text". Subject to the bullet rule above.',
  },
  {
    identifier: "debugHeading",
    type: "heading",
    label: "Troubleshooting",
  },
  {
    identifier: "debug",
    type: "boolean",
    label: "Show Debug Info",
    defaultValue: false,
    description:
      "Show a one-line summary of what PopClip provided (page URL, app, options) and copy the full report, including the URI, to the clipboard. Use it when a source link is missing.",
  },
];

exports.action = {
  title: "Save to Obsidian",
  icon: "iconify:simple-icons:obsidian",
  requirements: ["text"],
  captureHtml: true,
  async code(input, options, context) {
    const text =
      String(input.markdown || "").trim() || String(input.text || "").trim();

    if (!text) {
      throw new Error("The selection is empty");
    }

    const vault = String(options.vaultName || "").trim();
    if (!vault) {
      throw popclip.settingsRequiredError("Set the Obsidian vault name first");
    }

    const now = new Date();
    const target = options.target || "new";
    const selectedUrl =
      input.isUrl && input.data && input.data.urls ? input.data.urls[0] : undefined;
    let sourceUrl = context && context.browserUrl;
    let sourceTitle = context && context.browserTitle;
    let urlSource = sourceUrl ? "popclip" : "no";

    if (!sourceUrl && isYab(context)) {
      const tab = await readYabTab();
      if (tab.url) {
        sourceUrl = tab.url;
        sourceTitle = tab.title || sourceTitle;
        urlSource = "yab";
      }
    }

    const body = buildCaptureText(text, options, sourceUrl, sourceTitle, selectedUrl, now);

    const params = [["vault", vault]];
    let append = true;

    if (target === "new") {
      const name = renderVaultPath(
        options.nameTemplate || DEFAULT_NAME_TEMPLATE,
        now,
        text,
      );

      if (!name) {
        throw new Error("The file name template produced an empty path");
      }

      const folder = renderVaultPath(options.folder, now, text);
      params.push(["filepath", withMarkdownExtension([folder, name].filter(Boolean).join("/"))]);
      params.push(["mode", "new"]);
      append = false;
    } else if (target === "daily") {
      params.push(["daily", "true"]);
      params.push(["mode", "append"]);
    } else {
      const notePath = renderVaultPath(options.notePath, now, text);

      if (!notePath) {
        throw popclip.settingsRequiredError("Set the note path to append to");
      }

      params.push(["filepath", withMarkdownExtension(notePath)]);
      params.push(["mode", "append"]);
    }

    const heading = String(options.heading || "").trim();
    if (heading && append) {
      params.push(["heading", heading.replace(/^#+\s*/, "")]);
    }

    params.push(["data", append ? `\n${body}` : body]);

    const uri = buildUri(params);

    if (optionBool(options.debug, false)) {
      const summary = [
        `url=${urlSource}`,
        `app=${(context && context.appName) || "?"}`,
        `link=${optionBool(options.sourceLink, true) ? "on" : "off"}`,
        `bullet=${optionBool(options.bullet, true) ? "on" : "off"}`,
        `ts=${optionBool(options.includeTimestamp, false) ? "on" : "off"}`,
        `sel=${selectedUrl ? "yes" : "no"}`,
      ].join(" ");

      const details = [
        summary,
        `page: ${sourceUrl || "(none)"}`,
        `pageTitle: ${sourceTitle || "(none)"}`,
        `selectedUrl: ${selectedUrl || "(none)"}`,
        `raw options: sourceLink=${JSON.stringify(options.sourceLink)} bullet=${JSON.stringify(options.bullet)} includeTimestamp=${JSON.stringify(options.includeTimestamp)}`,
        `app: ${(context && context.appName) || "(unknown)"}`,
        `uri: ${uri}`,
      ].join("\n");

      // Copy the full report: the popup itself truncates after 160 characters.
      if (popclip.copyText) {
        Promise.resolve(popclip.copyText(details)).catch(() => {});
      }
      popclip.showText(summary, { preview: true });
    }

    popclip.openUrl(uri, { activate: false });
  },
};
