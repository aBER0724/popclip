// #popclip
// name: Rote
// identifier: com.aber.popclip.extension.rote
// description: 将选中的纯文本保存到 Rote。
// icon: 'iconify:fa7-solid:sprout'
// entitlements: [network]

const axios = require("axios");

const MAX_TAGS = 20;
const MAX_TAG_LENGTH = 50;

function buildEndpoint(baseUrl) {
  const normalized = String(baseUrl || "")
    .trim()
    .replace(/\/+$/, "");

  if (!normalized) {
    throw new Error("请先填写 Rote 后端 API 地址");
  }
  if (!/^https:\/\//i.test(normalized)) {
    throw new Error("Rote 后端 API 地址必须使用 HTTPS");
  }
  if (/\/v2\/api\/openkey\/notes$/i.test(normalized)) {
    return normalized;
  }
  if (/\/v2\/api$/i.test(normalized)) {
    return `${normalized}/openkey/notes`;
  }
  return `${normalized}/v2/api/openkey/notes`;
}

function parseTags(value) {
  const tags = [];
  const seen = new Set();

  for (const rawTag of String(value || "").split(/[,，\s]+/u)) {
    const tag = rawTag.trim();
    if (!tag || seen.has(tag)) {
      continue;
    }
    if (Array.from(tag).length > MAX_TAG_LENGTH) {
      throw new Error(`标签“${tag.slice(0, 20)}…”超过 ${MAX_TAG_LENGTH} 个字符`);
    }
    seen.add(tag);
    tags.push(tag);
  }

  if (tags.length > MAX_TAGS) {
    throw new Error(`标签最多只能填写 ${MAX_TAGS} 个`);
  }
  return tags;
}

function redactSecret(message, secret) {
  const text = String(message || "请求失败");
  if (!secret) {
    return text;
  }
  return text.split(secret).join("[已隐藏]");
}

function getErrorMessage(error, openkey) {
  const responseData = error && error.response && error.response.data;
  const serverMessage =
    responseData && typeof responseData.message === "string"
      ? responseData.message
      : "";
  const fallback = error && typeof error.message === "string" ? error.message : "请求失败";
  return redactSecret(serverMessage || fallback, openkey).slice(0, 200);
}

exports.options = [
  {
    identifier: "baseUrl",
    type: "string",
    label: "后端 API 地址",
    description: "填写 Rote 后端服务地址（不是前端页面地址），例如 https://api.rote.example.com；也可填写以 /v2/api 结尾的地址。",
  },
  {
    identifier: "openkey",
    type: "secret",
    label: "OpenKey",
    description: "需要 SENDROTE 权限。密钥保存在 macOS 钥匙串中。",
  },
  {
    identifier: "tags",
    type: "string",
    label: "默认标签",
    description: "可选；使用逗号、中文逗号或空格分隔。",
    defaultValue: "popclip",
  },
  {
    identifier: "state",
    type: "multiple",
    label: "笔记状态",
    values: ["private", "public"],
    valueLabels: ["私密", "公开"],
    defaultValue: "private",
  },
];

exports.action = {
  title: "保存到 Rote",
  icon: "iconify:fa7-solid:sprout",
  requirements: ["text"],
  async code(input, options) {
    const content = String(input.text || "").trim();
    const openkey = String(options.openkey || "").trim();

    if (!content) {
      throw new Error("选中的文字为空");
    }
    if (!options.baseUrl || !openkey) {
      throw popclip.settingsRequiredError();
    }

    try {
      const endpoint = buildEndpoint(options.baseUrl);
      const tags = parseTags(options.tags);
      const payload = {
        openkey,
        content,
        state: options.state === "public" ? "public" : "private",
      };

      if (tags.length > 0) {
        payload.tags = tags;
      }

      const response = await axios.post(endpoint, payload, {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
      });

      if (!response.data || response.data.code !== 0) {
        const message = response.data && response.data.message;
        throw new Error(message || "Rote 返回了未知响应");
      }

      popclip.showSuccess();
    } catch (error) {
      throw new Error(`保存到 Rote 失败：${getErrorMessage(error, openkey)}`);
    }
  },
};
