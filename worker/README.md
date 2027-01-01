# Ask Meme 的 AI 后台

访客在 Meme 的对话框里打字提问时，网站把问题发到这里。Cloudflare 判断访客所在地区，中国大陆（CN）使用 DeepSeek，其他地区保持 Claude。密钥只存在 Cloudflare 里，网页上看不到。

- 现成的 11 个问题不经过这里，用的是 `ask.js` 里写好的答案。
- 新版网页可接收指向项目具体章节的链接，旧版网页仍会收到可打开的项目链接。新增章节随项目正文在部署时自动提取。
- 这里出错、太慢或到了上限时，网站会提示暂时无法回答，仍可点击预设问题。
- 提问内容不会被这个后台保存或写进日志。

## 平时会改的地方

| 想改什么 | 改哪里 |
|---|---|
| 项目正文和图片说明 | 修改四个项目 HTML。部署时 Python 3 自动提取 main 内的文字和图片 alt，图片内的文字需另补。 |
| 个人资料和项目摘要 | `src/knowledge.js` 的 `KNOWLEDGE` |
| 说话方式和规矩 | `src/knowledge.js` 的 `RULES` |
| 模型、每天总次数、允许的网址 | `wrangler.jsonc` 的 `vars` |
| 每人每分钟次数 | `wrangler.jsonc` 的 `PER_MINUTE` |

改完要重新运行 `npm run deploy` 才会生效。`KNOWLEDGE` 里不要写私人信息，访客有办法把它问出来。

## 在自己电脑上试

第一次先安装：`npm install`

- `npm run demo`：用假的 AI 试对话框，不需要密钥，也不花钱。
- `npm run dev`：用真的 AI。先在这个文件夹里新建 `.dev.vars`，写一行 `ANTHROPIC_API_KEY=你的密钥`。这个文件不会被提交到 GitHub。

然后打开 http://localhost:8000 或 http://localhost:8001 的网站，本地网站会自动连到这个后台。

## 上线

1. 在 [Claude Console](https://platform.claude.com) 注册、充值，在 Billing 或 Limits 里设每月花费上限，再创建一个密钥。
2. 注册 [Cloudflare](https://dash.cloudflare.com) 账号。
3. 在这个文件夹里运行 `npx wrangler login`，在浏览器里同意。
4. 运行 `npm run deploy`，记下它给出的网址，现在是 `https://ask-meme.nevenayin.workers.dev`。新网址要等证书生效才能打开。
5. 运行 `npx wrangler secret put ANTHROPIC_API_KEY`，按提示粘贴密钥。密钥只贴在这里，不要写进任何文件或聊天。
6. 把第 4 步的网址填进网站根目录 `ask.js` 的 `AI_ENDPOINT`，更新各页面里 `ask.js?v=` 的版本号，再发布网站。

想马上关掉 AI：把 `AI_ENDPOINT` 改回空的 `""` 并发布网站，或者在 Console 里停用密钥。

## 中国大陆访客使用 DeepSeek

1. 在 [DeepSeek 开放平台](https://platform.deepseek.com/) 确认 API 账户有余额，并创建 API key。普通聊天账号不能直接供网站调用。
2. 在 worker 目录运行 `npx wrangler secret put DEEPSEEK_API_KEY`，在终端提示处粘贴密钥。不要将它写进网站代码或聊天。
3. 如需本地真实测试，将密钥写到已忽略的 `.dev.vars`（`DEEPSEEK_API_KEY=...`），运行 `python3 build_projects.py`，再运行 `PROVIDER=deepseek ONLY=6 node --env-file=.dev.vars test/try-real.js`。
4. 发布包含新版隐私提示的网页，再运行 `npm run deploy` 发布后台（或者在同一轮完成两项）。中国大陆访客使用旧网页、密钥未设置或 DeepSeek 出错时，自动显示不可用，不会转发给 Claude。

两种模型读取相同的项目资料、历史和回复规则，共用每天 200 次、每人每分钟 6 次的限制。当前模型为 `deepseek-flash`。DeepSeek 遇到空 JSON、连接失败或临时服务错误时最多重试一次；结构化输出失败时重试普通文本模式，仍可回答但可能不附章节链接。日志只记录错误类别，不记录对话。一次访客提问可能调用模型两次，但只计一次站点问答次数。本地测试模拟 CN 地区，不能验证中国大陆到网站及 Worker 的实际网络连通性。

## 测试

`npm test` 用假的 AI 检查后台，不花钱。

改过资料或规矩后，先运行 `python3 build_projects.py`，再运行 `node --env-file=.dev.vars test/try-real.js`，用真的 AI 答测试问题，自己读一遍。每次不到 1 美分。
