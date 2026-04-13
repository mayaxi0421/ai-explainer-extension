# AI 概念解释器 · Chrome 插件

> 划词即解释 · AI 术语秒懂 · 基于火山方舟 / 兼容 OpenAI 接口

在任意网页划选 AI 术语（RAG、Embedding、Agent、MCP……），弹出卡片即时解释，用设计师/产品经理能听懂的语言讲清楚。

---

## 功能特性

- **划词触发**：选中任意文本，右下角浮现解释按钮，点击即展开
- **结构化输出**：一句话定义 → 白话解释 + 类比 → 设计师视角 → 常见误区 → 相关概念
- **多义词识别**：Token / API / 模型等多义词自动拆解，展示各含义场景
- **Markdown 渲染**：支持加粗、代码块、列表、ASCII 关系图
- **流式输出**：打字机效果，无需等待全部完成
- **本地存储**：API Key 保存在本地，不经过任何中间服务器

## 安装方法

### 方式一：下载 zip 安装（推荐）

1. 点击右上角 [Releases](../../releases) → 下载最新版 `ai-explainer-extension.zip`
2. 解压到本地任意文件夹
3. Chrome 地址栏输入 `chrome://extensions/` → 打开右上角「开发者模式」
4. 点击「加载已解压的扩展程序」→ 选择解压后的文件夹

### 方式二：clone 源码安装

```bash
git clone https://github.com/mayaxi0421/ai-explainer-extension.git
```

然后在 `chrome://extensions/` 中加载该文件夹。

## 配置

安装后点击页面右下角插件图标（或任意划词后点击设置入口）：

| 配置项 | 说明 |
|--------|------|
| **API Key** | 火山方舟控制台获取：[console.volcengine.com/ark](https://console.volcengine.com/ark) |
| **Model ID** | 填入你的方舟推理接入点 ID（如 `ep-xxxxxxxx`）|

> 也可对接其他兼容 OpenAI 接口的服务，修改 `background.js` 中的 `API_URL` 即可。

## 文件结构

```
ai-explainer-extension/
├── manifest.json     # 插件配置
├── background.js     # Service Worker：API 调用、流式转发
├── content.js        # 页面注入：划词检测、弹窗渲染、Markdown 解析
└── README.md
```

## 适用场景

- 设计师/产品经理阅读技术文档、AI 产品需求时遇到陌生术语
- 学习 AI 相关知识时快速建立概念认知
- 团队内部分享时用于名词解释

---

Made with Claude Code
