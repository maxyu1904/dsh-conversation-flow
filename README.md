# dsh-conversation-flow

**Visual flowchart canvas plugin for DeepSeek Harness (DSH)** — organize, group, annotate, and connect your DSH conversations across long-running, multi-session tasks.

一款面向 **DeepSeek Harness (DSH)** 的可视化对话流程图画布插件，帮助你把长周期复杂任务中的多个 DSH 会话整理成一目了然的流程图。

---

## 核心功能 / Features

- **原生集成到 DeepSeek Harness 左侧栏与会话头部**
  - 通过 DSH Cordis 客户端 `sidebar.panellist` + `main` 插槽，在左侧导航栏增加「对话画布」入口，点击即可全屏打开画布。
  - 在会话界面右上角（`conversation.session.header.actions`）提供 **「返回画布 ×」** 快捷按钮，从画布打开会话查看后一键即可回到画布。
  - 实时读取 DSH 活跃对话（同步 `ctx.sessions.list` 与宿主 `sessionController.list`），自动过滤已归档和空白会话；默认筛选 **「未入画布」**，并长期记忆选定工作区。

- **串联流程 + 并行外框分组 + 自定义普通卡片**
  - **1 → 1 串联 & 1 → N 并行分支**：悬停卡片四边圆点即可拉出带箭头的贝塞尔流程线，自由连接多个并列会话。
  - **并行外框（Group Frame）**：当某个阶段存在多个并列会话（例如同时排查 3 个问题）时，框选它们并按 `G`（或点击「套上外框」）即可创建一个外框容器，把这几个并列会话作为一个整体。
  - **外框直接参与串联**：外框自身四边也带有连接点，可以直接连出 `[阶段1：了解项目] → [外框：并行排查 A/B/C] → [阶段3：回归验证]` 的清晰结构！
  - **自定义普通卡片（思路分析节点）**：按 `N` 或点击「普通卡片」即可创建独立于 DSH 会话的自由卡片，支持自由调整大小、编写多行思路分析内容，并与会话卡片、并行外框自由连线混排。

- **标题与备注分离管理**
  - **双击卡片标题**：直接修改对话名称，并同步重命名真实 DSH 会话。
  - **标题下方独立备注区**：为任意会话独立添加备注显示在标题下方，点击即可行内编辑，互不干扰。
  - 同时支持任务状态标签（待处理 / 进行中 / 已完成 / 阻塞中）与卡片配色。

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
shasum -a 256 -c dsh-conversation-flow-0.2.0.tgz.sha256

# 直接通过 Release URL 或本地 .tgz 路径安装（Web Profile）
dsh plugin --profile web add https://github.com/maxyu1904/dsh-conversation-flow/releases/download/v0.2.0/dsh-conversation-flow-0.2.0.tgz

# 或安装到 Desktop Profile（需先退出 DeepSeek Harness Desktop，或在 Desktop「设置 → 插件」中选择本地 tgz 安装）
dsh plugin --profile desktop add ./dsh-conversation-flow-0.2.0.tgz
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
| `N` | 在画布新建自定义普通卡片（思路分析节点） |
| `G` | 将选中的多个并行卡片一键套上外框分组 |
| 双击卡片标题 / 标题下方备注 / 外框 / 连线 | 分别编辑对话名称、下方备注、外框标题、连线标签 |
| 悬停卡片或外框边缘圆点拖拽 | 拉出流程箭头（支持卡片↔卡片、卡片↔外框、外框↔外框） |
| 右键画布 / 卡片 / 外框 / 连线 | 打开对应元素的快捷操作菜单 |
| `F` | 适应画布视图 |
| `Cmd/Ctrl + Z` / `Shift + Z` | 撤销 / 重做 |
| `Delete` / `Backspace` | 删除选中连线、移除选中卡片或解散选中外框 |

---

## License

[MIT](./LICENSE)
