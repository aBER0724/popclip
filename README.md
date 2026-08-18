# PopClip Extensions (My Personal Collection)

我自用的 PopClip 扩展合集，日常选中文字即用的三个小工具。

## 插件列表

| 目录 | 插件 | 功能 | 语言 |
| --- | --- | --- | --- |
| [`ai_tts/`](ai_tts/) | OpenAI TTS | 把选中的文本用 OpenAI TTS API 转成语音并播放 | EN / 中文 |
| [`dict-fr-ja-en/`](dict-fr-ja-en/) | Auto CN Dictionary | 自动识别日文 / 法文 / 英文，打开对应词典查词 | EN |
| [`rote/`](rote/) | Rote | 把选中的纯文本保存到 Rote 笔记 | 中文 |

## 概览

### 1. OpenAI TTS — `ai_tts/`

选中文字 → 朗读。支持自定义模型、音色、音频格式（mp3/opus/aac/flac）和语速（0.25x–4.0x），Base URL 可指向 OpenAI 官方、代理或自部署的 OpenAI 兼容服务。

- 安装：双击 `ai_tts/OpenAI TTS.popclipext`
- 配置：API Key 必填（存钥匙串）；Base URL / Model / Voice / Format / Speed 可选
- 详见 [`ai_tts/README.md`](ai_tts/README.md) 与 [`ai_tts/README_zh.md`](ai_tts/README_zh.md)

### 2. Auto CN Dictionary — `dict-fr-ja-en/`

一个按钮自动选词典：

- 含假名 / 汉字 → Jisho（日文词典）
- 像法文的拉丁文 → Frdic（法汉词典）
- 其余 → 网易有道英汉词典

法文识别基于重音符号、常用虚词、撇号形式和词尾启发式；英文与法文之间是启发式判断，个别短词可能去错地方。

- 安装：双击 `dict-fr-ja-en/AutoCNDictionary.popclipext`
- 分享打包（在 `dict-fr-ja-en/` 目录下）：

  ```sh
  ditto -c -k --sequesterRsrc --keepParent "AutoCNDictionary.popclipext" "AutoCNDictionary.zip"
  ```

### 3. Rote — `rote/`

选中纯文本 → 保存到 Rote 笔记（`POST /v2/api/openkey/notes`）。支持默认标签（逗号/中文逗号/空格分隔，最多 20 个、每个 50 字符）和私密/公开状态，默认私密。OpenKey 存钥匙串，报错时会自动打码。

- 安装：双击 `rote/Rote.popclipext`
- 后端地址需 HTTPS（可填站点地址、`/v2/api` 地址或完整 OpenKey 接口地址，插件会自动拼接）
- 详见 [`rote/README.md`](rote/README.md)

## 快速安装

```sh
# 逐个安装需要的插件
open "ai_tts/OpenAI TTS.popclipext"          # OpenAI TTS
open "dict-fr-ja-en/AutoCNDictionary.popclipext"  # Auto CN Dictionary
open "rote/Rote.popclipext"                   # Rote
```

或直接在 Finder 中双击对应的 `.popclipext` 目录，PopClip 会弹出安装确认。

## 安全说明

- 本仓库不含任何 API Key / 密钥 / 凭据。
- 所有密钥（OpenAI API Key、Rote OpenKey）均由 PopClip 以 `secret` 选项类型保存到 **macOS 钥匙串**，不会写入扩展文件或本仓库。
- 提交前请勿在 `Config.plist` / `Config.js` 等文件中写入真实密钥；若要分享，密钥留空即可，每个用户安装后自行填写。

## 开发 / 结构约定

- 每个插件保持独立目录，自带 `README` 与 `*.popclipext` 可安装包。
- 共享内容（如通用图标、构建脚本）可放在根目录，避免重复。
- 本仓库仅为自用，随用随改，不保证向后兼容。

## License

自用仓库，无开源许可（All rights reserved）。请不要在未确认的情况下直接搬运发布。