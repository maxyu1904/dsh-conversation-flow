# dsh-conversation-flow

**Visual flowchart canvas plugin for DeepSeek Harness (DSH)** — organize, group, annotate, and connect your DSH conversations across long-running, multi-session tasks.

一款面向 **DeepSeek Harness (DSH)** 的可视化对话流程图画布插件，帮助你把长周期复杂任务中的多个 DSH 会话整理成一目了然的流程图。

---

## 核心功能 / Features

- **原生集成到 DeepSeek Harness 左侧栏**
  - 通过 DSH Cordis 客户端 `sidebar.panellist` + `main` 插槽，在左侧导航栏增加「对话画布」入口，点击即可全屏打开画布。
  - 实时读取 DSH 全部对话（同步 `ctx.sessions.list` 与宿主 `sessionController.list`），支持按工作区、搜索关键词、运行状态、是否已备注/未入画布快速筛选。
  - 支持直接从画布卡片点击「打开」跳回对应的 DSH 会话，或在画布内直接新建 DSH 会话。

- **串联流程 + 并行外框分组（核心亮点）**
  - **1 → 1 串联 & 1 → N 并行分支**：悬停卡片四边圆点即可拉出带箭头的贝塞尔流程线，自由连接多个并列会话。
  - **并行外框（Group Frame）**：当某个阶段存在多个并列会话（例如同时排查 3 个问题）时，框选它们并按 `G`（或点击「套上外框」）即可创建一个外框容器，把这几个并列会话作为一个整体。
  - **外框直接参与串联**：外框自身四边也带有连接点，可以直接连出 `[阶段1：了解项目] → [外框：并行排查 A/B/C] → [阶段3：回归验证]` 的清晰结构！
  - 拖动外框会带动框内所有卡片一起移动，支持一键纵向/横向对齐框内卡片，也支持折叠外框为紧凑阶段块。

- **固定自定义备注（不受会话标题变化影响）**
  - 双击画布上的任意卡片（或在右侧属性面板）即可为该会话设置**自定义备注**。
  - **显示规则**：只要设置了备注，卡片主标题将**始终显示你的备注**（例如“了解项目结构”、“修复认证超时”），不会因为 DSH 会话原标题自动变化而漂移；未设置备注时默认显示会话原标题。
  - 同时支持详细备忘、任务状态标签（待处理 / 进行中 / 已完成 / 阻塞中）与卡片配色。

- **多画布 & 自动排版 & 本地持久化**
  - 支持创建多个任务画布，不同长任务互不干扰。
  - 一键**自动排版**会按连线拓扑层级与并行外框分组，自动从左到右整齐排列。
  - 支持撤销/重做（`Cmd/Ctrl+Z`）、JSON 导入/导出备份，数据通过 DSH 宿主路由自动持久化保存到 `~/.dsh/conversation-flow/state.json`。

---

## 项目结构 / Architecture

```text
conversation-flow/
├── package.json              # DSH 插件清单 (dsh.bundle.patch + dsh.client)
├── cordis.patch.yml          # Cordis profile 挂载补丁
├── assets/logo.svg           # 插件图标
├── src/
│   ├── shared/types.ts       # 画布、外框、节点、连线、备注数据模型
│   ├── host/
│   │   ├── index.ts          # DSH Cordis Host 插件：挂载 /conversation-flow/* 路由
│   │   └── store.ts          # ~/.dsh/conversation-flow/state.json 原子持久化
│   ├── client/
│   │   └── index.ts          # DSH Cordis Client 插件：注册 sidebar.panellist 与 main
│   └── ui/
│       ├── App.tsx           # 多画布状态管理、快捷键、导入导出
│       ├── geometry.ts       # 贝塞尔连线、外框包裹与拓扑自动排版算法
│       ├── colors.ts         # 主题色板与状态配置
│       ├── styles.css        # 适配 DSH --dsw-alias-* 原生明暗主题样式
│       └── components/       # TopBar / Sidebar / FlowCanvas / Inspector
├── scripts/build.mjs         # 构建 lib/index.js (Host) 与 client/client.js (Client)
├── lib/index.js              # 构建产物：Host 入口
└── client/client.js          # 构建产物：DSH ModuleLoader Client 包
```

---

## 安装与使用 / Install & Usage

### 方式一：通过 Release `.tgz` 包安装（推荐，免构建）

前往 [GitHub Releases](https://github.com/maxyu1904/dsh-conversation-flow/releases) 下载最新版本的 `dsh-conversation-flow-<version>.tgz`（可选使用同页发布的 `.sha256` / `SHA256SUMS.txt` 校验完整性）：

```bash
# 校验 SHA-256（可选）
shasum -a 256 -c dsh-conversation-flow-0.1.0.tgz.sha256

# 直接通过 Release URL 或本地 .tgz 路径安装（Web Profile）
dsh plugin --profile web add https://github.com/maxyu1904/dsh-conversation-flow/releases/download/v0.1.0/dsh-conversation-flow-0.1.0.tgz

# 或安装到 Desktop Profile（需先退出 DeepSeek Harness Desktop，或在 Desktop「设置 → 插件」中选择本地 tgz 安装）
dsh plugin --profile desktop add ./dsh-conversation-flow-0.1.0.tgz
```

### 方式二：直接从 GitHub 仓库安装

```bash
# 安装到 DSH Web Profile
dsh plugin --profile web add github:maxyu1904/dsh-conversation-flow

# 或退出 DSH Desktop 后安装到 Desktop Profile
dsh plugin --profile desktop add github:maxyu1904/dsh-conversation-flow
```

### 从源码本地构建与安装

1. 克隆并构建：
```bash
git clone https://github.com/maxyu1904/dsh-conversation-flow.git
cd dsh-conversation-flow
npm install
npm run typecheck
npm run build
npm test
```

2. 安装到本地 DeepSeek Harness：
- **DSH Web Profile**：
  ```bash
  dsh plugin --profile web add /path/to/dsh-conversation-flow
  ```
- **DeepSeek Harness Desktop**：在「设置 → 插件」从本地目录安装，或退出 Desktop 后运行：
  ```bash
  dsh plugin --profile desktop add /path/to/dsh-conversation-flow
  ```
3. 重启或刷新后，左侧导航栏即可看到 **「对话画布」** 入口。

---

## 快捷键 / Shortcuts

| 操作 / 快捷键 | 功能 |
| --- | --- |
| 滚轮 | 以光标为中心平滑缩放画布 |
| 空白处左键拖拽（默认平移模式 `H`） | 平移画布（中键 / 空格+拖拽同样支持） |
| `Shift + 空白处左键拖拽` / 框选模式 `V` | 框选多个并行卡片 |
| 拖拽左侧列表项到画布 | 添加 DSH 对话卡片到指定位置（拖入外框会自动归组） |
| `G` | 将选中的多个并行对话一键套上外框分组 |
| 双击卡片 / 双击外框 / 双击连线 | 行内快速编辑备注、重命名外框、编辑连线标签 |
| 悬停卡片或外框边缘圆点拖拽 | 拉出流程箭头（支持卡片↔卡片、卡片↔外框、外框↔外框） |
| 右键画布 / 卡片 / 外框 / 连线 | 打开对应元素的快捷操作菜单 |
| `F` | 适应画布视图 |
| `Cmd/Ctrl + Z` / `Shift + Z` | 撤销 / 重做 |
| `Delete` / `Backspace` | 删除选中连线、移除选中卡片或解散选中外框 |

---

## License

[MIT](./LICENSE)
