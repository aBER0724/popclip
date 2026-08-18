# Rote PopClip

一个只处理纯文字的 PopClip 插件：选中文字后，点击 **保存到 Rote**，通过 Rote OpenKey API 创建笔记。

## 功能

- 仅在选中纯文字时显示操作。
- 使用 Rote 官方 `POST /v2/api/openkey/notes` 接口。
- OpenKey 保存在 macOS 钥匙串中，不保存用户名和密码。
- 支持默认标签，标签可用逗号、中文逗号或空格分隔。
- 可选择创建私密或公开笔记，默认私密。
- 支持直接填写站点地址、`/v2/api` 地址或完整的 OpenKey 创建笔记地址。

## 安装

双击以下插件目录，或将它拖入 PopClip：

```text
Rote.popclipext
```

插件位置：

```text
rote/Rote.popclipext
```

## 配置

在 PopClip 的 Rote 插件设置中填写：

| 配置项 | 说明 |
| --- | --- |
| 后端 API 地址 | Rote 后端服务地址，例如 `https://api.rote.example.com`，不是前端页面地址。必须使用 HTTPS。 |
| OpenKey | 在 Rote 中创建的 API Key，需要 `SENDROTE` 权限。 |
| 默认标签 | 可选，默认为 `popclip`。支持逗号、中文逗号或空格分隔。 |
| 笔记状态 | `私密` 或 `公开`，默认私密。 |

后端 API 地址也可以填写为：

```text
https://api.rote.example.com/v2/api
```

插件会自动请求：

```text
https://api.rote.example.com/v2/api/openkey/notes
```

如果部署时由反向代理把前端域名下的 `/v2/api` 转发到 Rote 后端，那么前后端可以填写同一个域名；否则必须填写实际的后端服务域名。

## API 请求

插件按照 Rote 官方 API 文档发送以下请求：

```http
POST /v2/api/openkey/notes
Content-Type: application/json
```

请求体结构：

```json
{
  "openkey": "YOUR_API_KEY",
  "content": "选中的文字",
  "tags": ["popclip"],
  "state": "private"
}
```

## 注意事项

- 这里需要填写 Rote 后端 API 地址，不是浏览器访问的前端页面地址。
- 如果前端域名已经通过反向代理暴露 `/v2/api`，则可以使用前端同域地址。
- PopClip 的 JavaScript 网络沙箱只允许访问 HTTPS 地址。
- 标签最多 20 个，每个标签最多 50 个字符。
- 插件只发送选中的纯文本，不发送当前网页地址、标题、HTML 或剪贴板内容。
