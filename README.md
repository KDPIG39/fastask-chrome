# 速问 FastAsk

**划词即问，随时追问。** 在 Chrome 网页中选中文字，速问会结合标题、章节和前后文解释它在这里的含义。你可以直接追问，也可以换一个模型继续聊。

[下载 ZIP](https://github.com/KDPIG39/fastask-chrome/archive/refs/heads/main.zip) · [版本发布](https://github.com/KDPIG39/fastask-chrome/releases) · [安装与使用](docs/guide.md) · [隐私与数据流向](PRIVACY.md) · [更新记录](CHANGELOG.md)

![在同一篇文章中解释上下文窗口，并从 DeepSeek 切换到 Qwen](docs/preview.png)

*Chrome 浮窗实测，问答和来源使用模拟数据。*

## 先试一次

点击上方「下载 ZIP」并解压。进入解压后的项目目录，用 Chrome 打开 `extension/demo.html`。点击「帮我选中关键词」和「AI 查询」，分别看看 AI 文章和航天文章中的「窗口」是什么意思。这两篇试读使用预设回答，不需要密钥。

## 在自己的网页上用

1. 在桌面 Chrome 112 或更高版本中打开 `chrome://extensions/`，开启「开发者模式」。
2. 点击「加载未打包的扩展程序」，选择包含 `manifest.json` 的 **extension** 文件夹。安装后保留该目录。
3. 在设置页选择模型并保存。云端服务使用你自己的 API Key，费用由相应服务商收取。使用本机 Ollama 需先启动服务并安装模型。
4. 刷新已打开的文章，选中一句话，点「AI 查询」。若要继续提问，按 Enter 发送，Shift + Enter 换行。

| 模型服务 | 连接方式 | 追问时搜索网页 |
| --- | --- | --- |
| DeepSeek | DeepSeek 开放平台 API Key | 取决于所选模型和服务权限 |
| 通义千问 | 阿里云百炼北京地域 API Key | 取决于所选模型和服务权限 |
| Ollama | 本机 127.0.0.1 端口 11434 | 不支持 |

首轮聚焦原文。追问时可以拓展话题，也可以选择「自动联网」「联网优先」或「关闭联网」。有检索结果时可展开来源核对。常见的直接换汇问题可单独查询参考报价。

在浮窗顶部点模型名称可切换已配置的模型。切换不会自动发送请求，下一次向新模型提问时会带上原文片段、首次解释和最近四轮对话。不要把敏感内容发给云端服务。

## 开发与测试

仓库包含可直接加载的扩展。修改浮窗时编辑 `src/reader.js` 和 `src/reader.css`，运行下列命令重新生成 `extension/reader.js` 并执行测试。其他扩展代码直接维护在 `extension/` 中。建议使用 Node.js 22 或更新版本，无需安装依赖。

```sh
node scripts/build.cjs
node --test tests/*.test.cjs
```

测试使用模拟响应，覆盖模型请求、上下文边界、联网来源和汇率换算。测试后在扩展管理页点击重新加载，再刷新文章。

## 开源许可

速问 FastAsk 采用 [MIT 许可证](LICENSE)。第三方图标及其许可见 [NOTICE.txt](extension/NOTICE.txt)。
