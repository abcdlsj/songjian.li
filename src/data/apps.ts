export type Lang = 'zh' | 'en'

export type Category =
  | 'all'
  | 'writing-work'
  | 'ai-dev'
  | 'utility'
  | 'media'
  | 'self-hosted'

export interface Bilingual {
  zh: string
  en: string
}

export interface ScreenshotItem {
  src: string
  srcDark?: string
  srcZh?: string
  srcDarkZh?: string
  label: Bilingual
  /** 'portrait' for tall popovers like Gauge so the stage centers it cleanly */
  fit?: 'contain' | 'cover' | 'portrait'
}

export interface AppEntry {
  slug: string
  index: string
  name: string
  repo: string
  version?: string
  category: Exclude<Category, 'all'>
  platforms: string[]
  icon: string
  brewCask?: string
  installCmd?: string
  website?: string
  stack: string
  license: string
  oneLiner: Bilingual
  summary: Bilingual
  features: {
    title: Bilingual
    detail: Bilingual
  }[]
  screenshots: ScreenshotItem[]
  pendingScreenshot?: boolean
}

export const CATEGORIES: { id: Category; label: Bilingual }[] = [
  { id: 'all', label: { zh: '全部', en: 'All' } },
  { id: 'writing-work', label: { zh: '写作与协作', en: 'Writing & Work' } },
  { id: 'ai-dev', label: { zh: 'AI 与开发', en: 'AI & Dev' } },
  { id: 'utility', label: { zh: '桌面效率', en: 'Desktop Utility' } },
  { id: 'media', label: { zh: '影音与串流', en: 'Media & Stream' } },
  { id: 'self-hosted', label: { zh: '自托管', en: 'Self-Hosted' } },
]

export const APPS: AppEntry[] = [
  {
    slug: 'quiet',
    index: '01',
    name: 'Quiet',
    repo: 'abcdlsj/quiet',
    version: 'v0.8.6',
    category: 'writing-work',
    platforms: ['macOS', 'Windows', 'iOS'],
    icon: '/media/icons/quiet.svg',
    brewCask: 'quiet',
    stack: 'Rust · SQLite FTS5 · Tiptap v3 · Tauri v2 · SwiftUI',
    license: 'MIT',
    oneLiner: {
      zh: '面向本地 Markdown 文件的个人写作与知识库，打开即写，全文检索即时响应。',
      en: 'A local-first writing and knowledge space built directly over Markdown files on your disk.',
    },
    summary: {
      zh: '所有随笔与长文都以标准 Markdown 留在本地磁盘，不绑定云端账号。提供时间流速记、长文编辑、年度写作热力图与毫秒级全文检索，跨 macOS、Windows 与原生 iOS 端一致体验。',
      en: 'Every note and essay stays as plain Markdown on your own drive—no proprietary vault or hosted lock-in. Combines a fast thought stream, structured pages, activity heatmaps, and instant full-text search across macOS, Windows, and native iOS.',
    },
    features: [
      {
        title: { zh: '纯本地 Markdown 文件', en: 'Plain Markdown on disk' },
        detail: {
          zh: '数据直接以文件夹和 .md 存放，任何编辑器或同步盘都能直接读写。',
          en: 'Stored directly as standard folders and .md files—readable by any editor or sync tool.',
        },
      },
      {
        title: { zh: '时间流 + 长文双视图', en: 'Stream & long-form pages' },
        detail: {
          zh: '随手记进每日时间流，随时展开成结构化长文与双向引用，千条随笔满帧滚动。',
          en: 'Capture fleeting thoughts in a daily stream or expand into structured pages with 60fps scrolling over thousands of entries.',
        },
      },
      {
        title: { zh: '即时全文检索与热力图', en: 'Instant search & heatmap' },
        detail: {
          zh: '本地索引驱动的毫秒级检索与写作热力图，回顾思路无需翻文件夹。',
          en: 'Sub-millisecond local full-text search paired with a writing activity heatmap.',
        },
      },
      {
        title: { zh: '桌面端与原生 iOS 同步', en: 'Desktop & native iOS' },
        detail: {
          zh: '桌面与移动端共享同一套文件结构，亮暗主题与中英界面原生适配。',
          en: 'Consistent light/dark reading and writing experience across macOS, Windows, and iOS.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/quiet/stream-light.webp',
        srcDark: '/media/shots/quiet/stream-dark.webp',
        label: { zh: '时间流写作', en: 'Thought Stream' },
      },
      {
        src: '/media/shots/quiet/heatmap-light.webp',
        label: { zh: '写作热力图', en: 'Activity Heatmap' },
      },
      {
        src: '/media/shots/quiet/page-peek-light.webp',
        label: { zh: '长文预览', en: 'Page Peek' },
      },
    ],
  },
  {
    slug: 'sumi',
    index: '02',
    name: 'Sumi',
    repo: 'abcdlsj/sumi',
    version: 'v6.17.0',
    category: 'writing-work',
    platforms: ['macOS', 'Linux', 'iOS', 'Web'],
    icon: '/media/icons/sumi.svg',
    brewCask: 'sumi',
    stack: 'Go · SQLite WAL · React · Wails v3 · SwiftUI',
    license: 'MIT',
    oneLiner: {
      zh: '自托管的人机协作空间，让人类成员与常驻 AI 代理在频道和任务里并肩工作。',
      en: 'A self-hosted collaboration space where humans and persistent AI agents work side by side.',
    },
    summary: {
      zh: '将频道对话、任务看板、版本化文档与常驻 AI 成员统一在一个轻量单节点服务中。AI 代理拥有持久工作区与记忆，像真实同事一样接单、交付、提交审批与回报状态。',
      en: 'Brings channels, tasks, versioned artifacts, and persistent AI agents into a single self-hosted server. Agents keep their own workspaces and memory, picking up tasks and collaborating alongside humans.',
    },
    features: [
      {
        title: { zh: '常驻 AI 同事机制', en: 'Persistent AI teammates' },
        detail: {
          zh: '按 @提及、私聊或任务指派自动唤醒，跨会话保留上下文与工作区。',
          en: 'Woken automatically on @mentions, DMs, or task assignments with persistent workspace and memory.',
        },
      },
      {
        title: { zh: '频道、任务与文档一体', en: 'Channels, tasks & artifacts' },
        detail: {
          zh: '每个任务拥有独立讨论流与状态机，长方案沉淀为可评论的版本化文档。',
          en: 'Dedicated thread per task with explicit status transitions and versioned shared artifacts.',
        },
      },
      {
        title: { zh: '单二进制轻量自托管', en: 'Lightweight self-hosting' },
        detail: {
          zh: '开箱即用的单服务架构，所有消息、附件与检索索引完全留在自有主机。',
          en: 'Single-node deployment backed by SQLite WAL—full ownership of messages and files.',
        },
      },
      {
        title: { zh: '桌面、Web 与原生 iOS', en: 'Desktop, Web & iOS' },
        detail: {
          zh: '覆盖 macOS 桌面客户端、浏览器端与原生 iOS 客户端，随时收发进度。',
          en: 'Native macOS desktop app, responsive web client, and native SwiftUI iOS app.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/sumi/hero-en.webp?v=2',
        srcZh: '/media/shots/sumi/hero-zh.webp?v=2',
        srcDark: '/media/shots/sumi/hero-en-dark.webp?v=2',
        srcDarkZh: '/media/shots/sumi/hero-zh-dark.webp?v=2',
        label: { zh: '协作空间', en: 'Workspace' },
      },
      {
        src: '/media/shots/sumi/tasks-light.webp?v=2',
        srcZh: '/media/shots/sumi/tasks-zh.webp?v=2',
        srcDark: '/media/shots/sumi/tasks-dark.webp?v=2',
        srcDarkZh: '/media/shots/sumi/tasks-zh-dark.webp?v=2',
        label: { zh: '任务流转', en: 'Task Board' },
      },
      {
        src: '/media/shots/sumi/agents-light.webp?v=2',
        srcZh: '/media/shots/sumi/agents-zh.webp?v=2',
        srcDark: '/media/shots/sumi/agents-dark.webp?v=2',
        srcDarkZh: '/media/shots/sumi/agents-zh-dark.webp?v=2',
        label: { zh: 'Agent 编排', en: 'Agent Roster' },
      },
    ],
  },
  {
    slug: 'warren',
    index: '03',
    name: 'Warren',
    repo: 'abcdlsj/warren',
    version: 'v0.46.0',
    category: 'ai-dev',
    platforms: ['macOS', 'Web', 'CLI'],
    icon: '/media/icons/warren.svg',
    brewCask: 'warren',
    stack: 'Swift · SwiftUI · Go · Ghostty · WebSocket',
    license: 'FSL-1.1-ALv2',
    oneLiner: {
      zh: '常驻本机或远程服务器的无头开发工作台，把多仓库任务、终端会话与编程代理收进同一工作区。',
      en: 'A headless-first workbench that keeps terminals, agent sessions, and embedded code editing alive on one durable Host.',
    },
    summary: {
      zh: '会话与工作区归属于常驻本机或 VPS 的 Host，合盖、断网或退出客户端都不会中断正在运行的 Claude Code、Codex 与终端进程。支持原生 macOS 桌面端（Ghostty 渲染）、Web/PWA 与 CLI 随时重连，并可并排打开 Diff 检查器与嵌入式编辑器。',
      en: 'Sessions live on a durable Host on your Mac or VPS—closing the app, switching networks, or sleeping your laptop never interrupts running shells or coding agents. Reconnect from the native macOS desktop (Ghostty), Web/PWA, or CLI with a side-by-side diff inspector and embedded editor.',
    },
    features: [
      {
        title: { zh: '持久不掉线的终端与代理会话', en: 'Durable Host-owned sessions' },
        detail: {
          zh: '进程常驻本机或远程 SSH 主机，退出客户端与切换设备均可无损接续终端与 Agent 上下文。',
          en: 'Sessions stay alive on your local daemon or remote SSH server across quits, reconnects, and devices.',
        },
      },
      {
        title: { zh: '跨仓库任务与 Worktree 编排', en: 'Cross-repo tasks & worktrees' },
        detail: {
          zh: '用 Task 聚合多个 Git 仓库的 Worktree 与运行中会话，侧边栏一键筛选活跃工作区。',
          en: 'Group Git worktrees across multiple repositories under one Task and filter the sidebar to active work only.',
        },
      },
      {
        title: { zh: '终端旁的 Diff 检查器与编辑器', en: 'Side-by-side inspector & editor' },
        detail: {
          zh: '在终端旁直接查看 Agent 改动的行内 Diff、提交历史与文件树，或并排挂载代码编辑器。',
          en: 'Inspect live diffs, commit history, and files beside your terminal without leaving the running session.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/warren/desktop.webp',
        label: { zh: '桌面工作台', en: 'Desktop Workbench' },
      },
    ],
  },
  {
    slug: 'beck',
    index: '04',
    name: 'Beck',
    repo: 'abcdlsj/beck',
    version: 'v0.4.12',
    category: 'utility',
    platforms: ['macOS'],
    icon: '/media/icons/beck.svg',
    brewCask: 'beck',
    stack: 'Rust · Tauri v2 · SolidJS · AppKit',
    license: 'MIT',
    oneLiner: {
      zh: '纯文本、零干扰的 macOS 键盘命令面板，一键切应用、查剪贴板、算单位与执行命令。',
      en: 'A local-first, plain-text, zero-noise keyboard command palette for macOS.',
    },
    summary: {
      zh: '去掉启动器里多余的图标墙、插件商店与视觉噪音，把应用切换、剪贴板历史、实时计算与自定义脚本收进一个极速响应的纯键盘界面。',
      en: 'Strips away launcher bloat, store upsells, and visual clutter—putting app switching, clipboard history, instant calculations, and custom commands into a razor-fast keyboard palette.',
    },
    features: [
      {
        title: { zh: '冷启动即响应', en: 'Instant keyboard invocation' },
        detail: {
          zh: '全局快捷键秒开面板，模糊匹配应用、窗口与系统指令，全程不离键盘。',
          en: 'Global hotkey opens immediately with fuzzy matching across apps, windows, and system actions.',
        },
      },
      {
        title: { zh: '内置剪贴板与表达式计算', en: 'Clipboard & live math' },
        detail: {
          zh: '本地保存文本与图片剪贴记录；输入算式、进制或单位换算直接给出结果并回车复制。',
          en: 'Local clipboard history plus inline math, unit conversion, and one-key copy.',
        },
      },
      {
        title: { zh: '纯文本高密度排版', en: 'Plain-text clarity' },
        detail: {
          zh: '克制的单行列表与清晰快捷键提示，不弹广告、不联网遥测。',
          en: 'Calm monochrome list density with explicit key hints—zero telemetry or network calls.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/beck/main.webp?v=2',
        srcZh: '/media/shots/beck/main-zh.webp?v=2',
        label: { zh: '命令面板', en: 'Command Palette' },
      },
      {
        src: '/media/shots/beck/calc.webp?v=2',
        srcZh: '/media/shots/beck/calc-zh.webp?v=2',
        label: { zh: '即时计算', en: 'Live Calculator' },
      },
      {
        src: '/media/shots/beck/clip.webp?v=2',
        srcZh: '/media/shots/beck/clip-zh.webp?v=2',
        label: { zh: '剪贴板历史', en: 'Clipboard History' },
      },
    ],
  },
  {
    slug: 'kip',
    index: '05',
    name: 'Kip',
    repo: 'abcdlsj/kip',
    version: 'v0.2.25',
    category: 'ai-dev',
    platforms: ['macOS', 'Windows', 'Linux'],
    icon: '/media/icons/kip.svg',
    brewCask: 'kip',
    stack: 'Electrobun · Bun · React · Pi SDK · SQLite',
    license: 'MIT',
    oneLiner: {
      zh: '安静的跨平台桌面编程助手，把工具调用折叠成清晰日志，在文件改动前给出明确审批边界。',
      en: 'A quiet desktop coding assistant with collapsed work logs and explicit file-approval boundaries.',
    },
    summary: {
      zh: '放弃气泡聊天框，采用编辑排版式的对话与折叠工作流。读取操作静默执行，写入、改代码与执行终端命令前都会停下来展示行内 Diff 供确认，对话以可移植 JSONL 留在本地。',
      en: 'Replaces noisy chat bubbles with an editorial layout and collapsed tool logs. Reads run silently while edits and shell commands pause for an inline diff approval. Every thread persists locally as portable JSONL.',
    },
    features: [
      {
        title: { zh: '明确的安全审批边界', en: 'Explicit approval boundary' },
        detail: {
          zh: '写文件与命令执行自动暂停并渲染行内 Diff，敏感凭证路径默认拦截。',
          en: 'Writes, edits, and shell commands pause with inline diffs; credential paths are blocked outright.',
        },
      },
      {
        title: { zh: '折叠式工作日志', en: 'Collapsed work logs' },
        detail: {
          zh: '思考过程与多步工具调用折叠成单行摘要，界面始终保持可读。',
          en: 'Reasoning and tool calls collapse into clean single-line summaries rather than flooding the thread.',
        },
      },
      {
        title: { zh: '多模型协议与本地存储', en: 'Provider-agnostic & local' },
        detail: {
          zh: '兼容 OpenAI、Anthropic、Google 等协议，密钥存系统钥匙串，支持可选 S3/R2 增量备份。',
          en: 'Supports OpenAI, Anthropic, and Google protocols with keychain secrets and optional S3/R2 backup.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/kip/thread-light.webp?v=2',
        srcDark: '/media/shots/kip/thread-dark.webp?v=2',
        label: { zh: '专注对话', en: 'Focus Thread' },
      },
      {
        src: '/media/shots/kip/approval-light.webp?v=2',
        label: { zh: '行内 Diff 审批', en: 'Inline Approval' },
      },
    ],
  },
  {
    slug: 'gaze',
    index: '06',
    name: 'Gaze',
    repo: 'abcdlsj/gaze',
    version: 'v0.4.2',
    category: 'utility',
    platforms: ['macOS', 'Windows'],
    icon: '/media/icons/gaze.svg',
    brewCask: 'gaze',
    stack: 'Swift · AppKit · ScreenCaptureKit · Rust · Tauri v2',
    license: 'MIT',
    oneLiner: {
      zh: '毫秒级呼出的截图、长截图与原位标注工具，框选即画、完事即贴。',
      en: 'An instant, razor-sharp screenshot, scrolling capture, and in-place annotation tool.',
    },
    summary: {
      zh: '基于原生覆盖层与预热工作区，按下快捷键瞬间定格画面。支持智能窗口识别、滚动长截图、原位直接标注与独立编辑器精修，满足高频沟通与文档配图。',
      en: 'Uses native overlays and a pre-warmed workspace for zero-delay capture. Supports window detection, scrolling capture, in-place annotation right over the selection, and a dedicated editor.',
    },
    features: [
      {
        title: { zh: '零延迟原生框选', en: 'Zero-delay native capture' },
        detail: {
          zh: '原生渲染层直接响应快捷键，精准吸附窗口边框与像素坐标。',
          en: 'Native overlay snaps cleanly to windows and pixel edges the moment you press the hotkey.',
        },
      },
      {
        title: { zh: '原位标注与精修编辑器', en: 'In-place & full editor' },
        detail: {
          zh: '框选完立刻画箭头、序号、马赛克和高亮，也可一键进入编辑器加背景与阴影。',
          en: 'Annotate directly on screen with arrows, step badges, and blur, or open the full canvas editor.',
        },
      },
      {
        title: { zh: '滚动长截图', en: 'Scrolling capture' },
        detail: {
          zh: '自动拼接长网页与聊天记录，一次导出高清无断层长图。',
          en: 'Seamlessly stitches long pages and threads into a single crisp image.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/gaze/inplace-annotate.webp?v=2',
        label: { zh: '原生原位标注', en: 'Native In-Place Annotation' },
      },
      {
        src: '/media/shots/gaze/preferences.webp?v=2',
        srcDark: '/media/shots/gaze/preferences-dark.webp?v=2',
        label: { zh: '原生偏好设置', en: 'Native Settings' },
      },
      {
        src: '/media/shots/gaze/editor-hero.webp',
        label: { zh: '标注编辑器', en: 'Canvas Editor' },
      },
    ],
  },
  {
    slug: 'zoet',
    index: '07',
    name: 'Zoet',
    repo: 'abcdlsj/zoet',
    version: 'v0.6.4',
    category: 'media',
    platforms: ['macOS'],
    icon: '/media/icons/zoet.svg',
    brewCask: 'zoet',
    stack: 'Rust · Tauri v2 · SolidJS · libmpv · GLSL',
    license: 'MIT',
    oneLiner: {
      zh: '极简桌面视频播放器，内置实时 GPU 超分画质增强与沙盒化媒体源插件。',
      en: 'A minimal desktop video player with real-time GPU upscaling and sandboxed media plugins.',
    },
    summary: {
      zh: '以高性能播放内核为底座，融合原生 macOS 液态玻璃浮层控制条、热切换实时超分滤镜（含画内 A/B 分屏对比）以及隔离沙盒插件体系，原生支持 Emby / Jellyfin 与 WebDAV。',
      en: 'Pairs hardware-accelerated playback and a floating Liquid Glass HUD with hot-switchable real-time GPU upscaling (including in-frame A/B split comparison) and sandboxed Emby, Jellyfin, and WebDAV plugins.',
    },
    features: [
      {
        title: { zh: '实时 GPU 超分与 A/B 对比', en: 'Real-time GPU upscaling' },
        detail: {
          zh: '支持 ArtCNN、Anime4K、FSRCNNX 等预设热切换，4K 自动旁路与掉帧熔断保护。',
          en: 'Hot-switch ArtCNN, Anime4K, and FSRCNNX presets with auto-bypass for 4K and live A/B split view.',
        },
      },
      {
        title: { zh: '沙盒化媒体源插件', en: 'Sandboxed plugin system' },
        detail: {
          zh: '每个插件在隔离环境运行并拥有独立存储与网络白名单，官方内置 Emby 与 WebDAV。',
          en: 'Isolated plugin runtime with scoped storage and network allowlists; ships with Emby and WebDAV.',
        },
      },
      {
        title: { zh: '原生 macOS 液态玻璃界面', en: 'Native macOS HUD' },
        detail: {
          zh: '悬浮控制栏、迷你画中画模式与熟悉的播放快捷键，直连服务器选音轨、字幕与跳过片头。',
          en: 'Floating glass HUD, mini-player, server track/subtitle selection, and intro/credit skip.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/zoet/home.webp',
        label: { zh: 'Pure Glass 影院首页', en: 'Pure Glass Cinema Home' },
      },
      {
        src: '/media/shots/zoet/emby-detail.webp',
        label: { zh: '影片详情与音轨选择', en: 'Item Detail & Track Picker' },
      },
      {
        src: '/media/shots/zoet/plugins.webp',
        label: { zh: '沙盒化媒体源管理', en: 'Sandboxed Media Sources' },
      },
    ],
  },
  {
    slug: 'lull',
    index: '08',
    name: 'Lull',
    repo: 'abcdlsj/lull',
    version: 'v0.4.8',
    category: 'utility',
    platforms: ['macOS'],
    icon: '/media/icons/lull.svg',
    brewCask: 'lull',
    stack: 'Rust · Tauri v2 · CoreGraphics · IOKit',
    license: 'MIT',
    oneLiner: {
      zh: '克制的 macOS 护眼伴侣，按节律温柔调暗屏幕、平滑过渡暖色温并提醒远眺。',
      en: 'A quiet macOS eye-care companion that dims, warms, and paces your screen breaks on a calm rhythm.',
    },
    summary: {
      zh: '没有吵闹弹窗和焦虑倒计时。Lull 常驻菜单栏，按工作节律提供柔和的微休息与远眺提示，并结合时间曲线无感调节色温与屏幕护眼遮罩，在全屏会议或看片时自动避让。',
      en: 'No jarring lockouts or nagging popups. Lull sits quietly in your menu bar, pacing micro-breaks with gentle screen dimming, smooth color-temperature warmth, and smart pause during calls or fullscreen video.',
    },
    features: [
      {
        title: { zh: '无打扰节律提醒', en: 'Gentle break rhythm' },
        detail: {
          zh: '按 20-20-20 或自定义周期轻柔渐暗屏幕，支持一键顺延或跳过。',
          en: 'Follows 20-20-20 or custom cadences with soft screen dimming and instant snooze.',
        },
      },
      {
        title: { zh: '平滑暖色护眼滤镜', en: 'Smooth warm-tint shield' },
        detail: {
          zh: '多显示器同步调节色温与亮度，夜间长时间编码或阅读不刺眼。',
          en: 'Synchronized multi-display warmth and dimming that eases late-night eye strain.',
        },
      },
      {
        title: { zh: '会议与全屏智能暂停', en: 'Context-aware pausing' },
        detail: {
          zh: '自动识别全屏演示、视频播放或摄像头占用，绝不在关键时刻打断。',
          en: 'Automatically yields during fullscreen playback, presentations, or active calls.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/lull/break.webp?v=2',
        srcZh: '/media/shots/lull/break-zh.webp?v=2',
        label: { zh: '远眺光潮休息幕布', en: 'Peripheral Tide Break' },
      },
      {
        src: '/media/shots/lull/rhythm.webp?v=2',
        srcZh: '/media/shots/lull/rhythm-zh.webp?v=2',
        label: { zh: '节律设置', en: 'Rhythm Settings' },
        fit: 'portrait',
      },
      {
        src: '/media/shots/lull/shield.webp?v=2',
        srcZh: '/media/shots/lull/shield-zh.webp?v=2',
        label: { zh: '静默护盾', en: 'Auto-Silence Shield' },
        fit: 'portrait',
      },
    ],
  },
  {
    slug: 'eave',
    index: '09',
    name: 'Eave',
    repo: 'abcdlsj/eave',
    version: 'v0.4.3',
    category: 'utility',
    platforms: ['macOS'],
    icon: '/media/icons/eave.svg',
    brewCask: 'eave',
    stack: 'Pure Swift · AppKit · SwiftUI · Zero Dependencies',
    license: 'MIT',
    oneLiner: {
      zh: '原生 macOS 菜单栏收纳与无字刘海信号提示工具，零录屏权限、零第三方依赖。',
      en: 'A native macOS menu bar manager with textless Notch signals and zero Screen Recording permission.',
    },
    summary: {
      zh: '纯原生实现的两段式菜单栏隐藏、悬停悬浮二排展开、快捷键模糊搜菜单项，以及贴合 MacBook 刘海高度的无文字轻量侧翼通知（NotchBridge），同时开放本地自动化接口供脚本与 AI 代理推送信号。',
      en: 'Combines two-section menu bar hiding, a hover-triggered floating second row, keyboard search, and hardware-height textless Notch wings—plus a local automation API for scripts and AI agent hooks.',
    },
    features: [
      {
        title: { zh: '无字刘海侧翼信号', en: 'Textless Notch signals' },
        detail: {
          zh: '与刘海等高的极简图标与未读呼吸点，不弹大卡片，点击直达对应应用。',
          en: 'Hardware-height wings flanking the MacBook notch with icons, dots, and one-click app jump.',
        },
      },
      {
        title: { zh: '悬浮二排与智能点击路由', en: 'Floating second row' },
        detail: {
          zh: '悬停菜单栏图标展开隐藏项，不挤占顶部空间，支持左键唤窗与右键菜单转发。',
          en: 'Hover to reveal hidden items cleanly in a floating row without shifting the top bar.',
        },
      },
      {
        title: { zh: 'NotchBridge 本地自动化', en: 'NotchBridge local API' },
        detail: {
          zh: '通过 URL Scheme 或系统通知从 CLI、脚本与 AI 代理向刘海推送轻量状态信号。',
          en: 'Push visual status pings to the notch from shell scripts, CLIs, or agent hooks.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/eave/second-row.webp',
        label: { zh: '悬浮二排展开', en: 'Floating Second Row' },
      },
      {
        src: '/media/shots/eave/notch-showcase.webp',
        label: { zh: '无字刘海信号', en: 'NotchBridge Signals' },
      },
      {
        src: '/media/shots/eave/settings.webp',
        label: { zh: '偏好设置', en: 'Settings' },
      },
    ],
  },
  {
    slug: 'hark',
    index: '10',
    name: 'Hark',
    repo: 'abcdlsj/hark',
    version: 'v0.3.2',
    category: 'ai-dev',
    platforms: ['macOS', 'CLI'],
    icon: '/media/icons/hark.svg',
    brewCask: 'hark',
    stack: 'Go · Wails v3 · React · CodeMirror 6',
    license: 'MIT',
    oneLiner: {
      zh: '人类与 AI 代理共用同一工作区的本地 API 调试台，cURL 进、cURL 出，密钥锁进系统钥匙串。',
      en: 'A local-first API workbench shared by humans and AI agents—cURL in, cURL out, secrets in OS keychain.',
    },
    summary: {
      zh: '只做三件事并做到克制：任意位置粘贴 cURL 即导入、以 `{{placeholder}}` 隔离环境变量并将密钥存进系统钥匙串、桌面端与 CLI 共用同一套核心引擎，让你和你的 AI 代理驱动同一个请求集合。',
      en: 'Does three things cleanly: cURL in and out, placeholder isolation with secrets in the OS keychain, and one shared workspace driven identically from the desktop window or the `hark` CLI.',
    },
    features: [
      {
        title: { zh: 'cURL 无缝导入与导出', en: 'cURL in, cURL out' },
        detail: {
          zh: '窗口内任意非输入区粘贴 cURL 自动解析成结构化请求，随时一键还原复制。',
          en: 'Paste a curl command anywhere to import instantly; copy back as clean cURL with ⌘⇧C.',
        },
      },
      {
        title: { zh: '占位符与系统钥匙串隔离', en: 'Keychain secret isolation' },
        detail: {
          zh: 'URL 与请求头支持 `{{placeholder}}` 胶囊，真实密钥永不落盘明文。',
          en: 'Inline placeholder pills backed by the OS keychain so tokens stay out of plain files.',
        },
      },
      {
        title: { zh: '桌面端与 CLI 共用内核', en: 'Shared desktop & CLI core' },
        detail: {
          zh: '桌面按 ⌘↵ 与终端执行 `hark run` 行为完全一致，AI 代理可直接复用你的集合。',
          en: '⌘↵ in the desktop app and `hark run` in the terminal share the exact same Go core.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/hark/request.webp?v=2',
        srcDark: '/media/shots/hark/request-dark.webp?v=2',
        label: { zh: '请求与响应检查器', en: 'Request & Response' },
      },
      {
        src: '/media/shots/hark/workspace.webp?v=2',
        srcDark: '/media/shots/hark/workspace-dark.webp?v=2',
        label: { zh: '工作区总览', en: 'Workspace Overview' },
      },
    ],
  },
  {
    slug: 'waystone',
    index: '11',
    name: 'Waystone',
    repo: 'abcdlsj/Waystone',
    version: 'v0.1.5',
    category: 'media',
    platforms: ['macOS', 'Windows', 'iOS', 'Android'],
    icon: '/media/icons/waystone.svg',
    brewCask: 'waystone',
    stack: 'Rust · str0m WebRTC · Tauri v2 · SwiftUI · Jetpack Compose',
    license: 'MIT',
    oneLiner: {
      zh: '自托管的低延迟轻量 PC 游戏远程串流工具，在手机与平板上随时开玩电脑上的轻度游戏。',
      en: 'Self-hosted, low-latency remote game streaming for playing light PC games from phone or tablet.',
    },
    summary: {
      zh: '面向卡牌、策略与独立轻度 PC 游戏的点对点串流方案。主机端支持 Windows 与 macOS，客户端原生覆盖 iOS 与 Android，内置低延迟音视频传输与自定义触控按键映射。',
      en: 'Built for turn-based, strategy, and indie PC games. Runs native hosts on Windows and macOS with dedicated iOS and Android controllers over low-latency self-hosted WebRTC.',
    },
    features: [
      {
        title: { zh: '自托管低延迟直连', en: 'Self-hosted low-latency stream' },
        detail: {
          zh: '基于 WebRTC 点对点直连与端口转发，不经第三方中转服务器。',
          en: 'Direct WebRTC streaming and port forwarding without third-party cloud relays.',
        },
      },
      {
        title: { zh: '原生双端主机与移动控制器', en: 'Native hosts & mobile clients' },
        detail: {
          zh: '覆盖 Windows / macOS 主机端以及原生 iOS / Android 手持触控端。',
          en: 'Native host capture on Windows and macOS paired with SwiftUI and Compose clients.',
        },
      },
      {
        title: { zh: '为轻度游戏调优的交互', en: 'Tuned for light PC games' },
        detail: {
          zh: '针对鼠标点选、快捷键与触控手势专门优化，躺着也能顺手操作桌面游戏。',
          en: 'Thoughtful touch-to-mouse gestures and shortcut overlays tailored for desktop indie games.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/waystone/desktop.webp',
        label: { zh: '桌面主机与端口转发', en: 'Desktop Host & Tunnel' },
      },
    ],
  },
  {
    slug: 'gauge',
    index: '12',
    name: 'Gauge',
    repo: 'abcdlsj/gauge',
    version: 'v0.9.15',
    category: 'ai-dev',
    platforms: ['macOS'],
    icon: '/media/icons/gauge.svg',
    brewCask: 'gauge',
    stack: 'Go · Wails v3 · SQLite · macOS Menu Bar',
    license: 'MIT',
    oneLiner: {
      zh: '常驻 macOS 菜单栏的 Gemini 与 Google Cloud 配额仪表盘，点开即看各模型池余量与消耗。',
      en: 'A macOS menu-bar dashboard for Gemini and Google Cloud quota, model pools, and spend.',
    },
    summary: {
      zh: '后台按安静周期轮询并写入本地 SQLite 快照，界面只读本地数据：点开菜单栏瞬间看到模型池余量（5 小时 / 周额度）、CLI 调用、Colab 算力与信用消耗，不触发额外计费。',
      en: 'Background collectors snapshot upstream usage into local SQLite so clicking the menu bar opens instantaneously—showing model pools, CLI calls, Colab units, and credits without extra API calls.',
    },
    features: [
      {
        title: { zh: '零等待本地快照读取', en: 'Instant local-snapshot UI' },
        detail: {
          zh: '后台静默采集写入本地数据库，点开浮窗即刻呈现，绝不卡顿或额外扣费。',
          en: 'Quiet background polling writes local SQLite snapshots; the popover opens immediately.',
        },
      },
      {
        title: { zh: '多维度配额一屏掌握', en: 'Unified quota visibility' },
        detail: {
          zh: '汇集各模型池 5 小时与周配额、Gemini CLI 调用、BigQuery 与 Colab 消耗。',
          en: 'Tracks 5-hour and weekly model pools, Gemini CLI calls, BigQuery burn, and Colab units.',
        },
      },
      {
        title: { zh: '跟随系统亮暗外观', en: 'Adaptive light & dark' },
        detail: {
          zh: '克制的紧凑卡片布局与高对比进度条，原生融入 macOS 菜单栏。',
          en: 'Compact native menu-bar popover with crisp progress meters in both light and dark modes.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/gauge/popover-light.webp',
        srcDark: '/media/shots/gauge/popover-dark.webp',
        label: { zh: '菜单栏面板', en: 'Menu Bar Popover' },
        fit: 'portrait',
      },
      {
        src: '/media/shots/gauge/popover-dark.webp',
        label: { zh: '深色模式', en: 'Dark Mode' },
        fit: 'portrait',
      },
    ],
  },
  {
    slug: 'vireo',
    index: '13',
    name: 'Vireo',
    repo: 'abcdlsj/Vireo',
    version: 'v0.1.21',
    category: 'self-hosted',
    platforms: ['Web (PWA)', 'macOS', 'Linux'],
    icon: '/media/icons/vireo.svg',
    installCmd: 'curl -fsSL https://askvireo.com/install.sh | sh',
    website: 'https://askvireo.com',
    stack: 'Node.js · React PWA · SQLite · Cloudflare Workers · OpenAI Agents SDK',
    license: 'MIT',
    oneLiner: {
      zh: '运行在自有机器上的个人 AI 代理，按事务分线程处理并持续记住你的偏好，所有对外操作需经确认后执行。',
      en: 'A personal AI agent running on your own machine—one thread per matter, persistent memory, and confirmation before outward actions.',
    },
    summary: {
      zh: '所有对话、记忆、文件与浏览器会话都留在你自己的电脑或服务器上，前端通过 React PWA 随时随地接入，支持经由中继或 Tailscale 互联。发邮件、改日历、驱动桌面应用或派发编程代理前都会弹出确认卡片，避免越权执行。',
      en: 'Threads, memory, files, and browser sessions stay on your own laptop or server while a React PWA connects from anywhere over relay or Tailscale. Outward actions—emails, calendar invites, desktop automation, and coding agent runs—wait for explicit confirmation.',
    },
    features: [
      {
        title: { zh: '一件事一条独立线程', en: 'One thread per matter' },
        detail: {
          zh: '事务间上下文完全隔离，看板集中呈现待确认事项与进行中任务，并在线程结束后提炼长期记忆。',
          en: 'Each matter runs in its own isolated thread while a home board surfaces everything waiting for your approval or in progress.',
        },
      },
      {
        title: { zh: '显式确认与安全边界', en: 'Explicit confirmation gate' },
        detail: {
          zh: '发信、提交表单、删除与外部调用不会静默触发，推送通知直接附带确认与拒绝按钮。',
          en: 'Outward-facing actions pause with confirm, edit, or decline cards—reachable right from push notifications.',
        },
      },
      {
        title: { zh: '多节点互联与插件生态', en: 'Multi-node & plugins' },
        detail: {
          zh: '支持接管 Claude Code / Codex 等本地编程代理，并通过插件接入 Google、Telegram、飞书、Tailscale 与 MCP 服务。',
          en: 'Delegates repo work to Claude Code or Codex, and connects Google, Telegram, Lark, Tailscale, and MCP servers.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/vireo/board-en.webp',
        srcZh: '/media/shots/vireo/board-zh.webp',
        srcDark: '/media/shots/vireo/dark-board-en.webp',
        srcDarkZh: '/media/shots/vireo/dark-board-zh.webp',
        label: { zh: '事务看板', en: 'Home Board' },
      },
      {
        src: '/media/shots/vireo/thread-en.webp',
        srcZh: '/media/shots/vireo/thread-zh.webp',
        srcDark: '/media/shots/vireo/dark-thread-en.webp',
        srcDarkZh: '/media/shots/vireo/dark-thread-zh.webp',
        label: { zh: '事务线程', en: 'Matter Thread' },
      },
    ],
  },
  {
    slug: 'cupola',
    index: '14',
    name: 'Cupola',
    repo: 'abcdlsj/cupola',
    version: 'v1.8.0',
    category: 'self-hosted',
    platforms: ['Linux', 'Web (PWA)'],
    icon: '/media/icons/cupola.svg',
    installCmd: 'go run ./cmd/cupola serve',
    stack: 'Go · SQLite · React · TypeScript · PWA',
    license: 'MIT',
    oneLiner: {
      zh: '自托管 Linux 机群监控与 PWA 面板，一屏看清所有主机的资源、服务、容器与运行中的 AI 代理。',
      en: 'Self-hosted monitoring and PWA dashboard for Linux fleets—nodes, services, containers, and active AI agents in one view.',
    },
    summary: {
      zh: '面向 VPS、家庭实验室与台式机的轻量机群监控系统：每台主机运行一个只读 Agent，由单一 Hub 汇聚历史指标、systemd 服务、容器状态与编程代理开销，并提供高密度的桌面与移动端 PWA 界面。',
      en: 'Built for VPSes, homelabs, and workstations. One lightweight agent per host reports to a single hub—tracking CPU, disk, SMART, GPU, systemd units, containers, and running AI coding agents in a dense, fast PWA.',
    },
    features: [
      {
        title: { zh: '机群、节点与 AI 代理全览', en: 'Fleet, services & agent roster' },
        detail: {
          zh: '聚合 CPU、内存、磁盘、温度、监听端口与 systemd 单元，并自动识别正在运行的 Claude Code、Codex、Cursor 等代理进程。',
          en: 'Combines host metrics, sensors, containers, and systemd units with a live roster of running coding agents and model servers.',
        },
      },
      {
        title: { zh: '无公网端口的推拉双模式', en: 'Zero-config NAT support' },
        detail: {
          zh: '局域网主机可由 Hub 主动拉取，NAT 后主机可主动上报，无需额外中转或复杂隧道配置。',
          en: 'Hub polls reachable LAN hosts while NATed nodes push samples—no inbound port or relay required.',
        },
      },
      {
        title: { zh: '默认只读与受控远端动作', en: 'Read-only by default' },
        detail: {
          zh: '支持在手机上触发预设的 Wake-on-LAN 或固定脚本，绝不开放任意 Shell；指标与事件告警支持 Webhook、Telegram、Discord 与 ntfy。',
          en: 'Remote actions are locked to pre-configured scripts or Wake-on-LAN, paired with signed webhook, Telegram, Discord, and ntfy alerts.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/cupola/overview-light.webp',
        srcDark: '/media/shots/cupola/overview-dark.webp',
        label: { zh: '机群总览', en: 'Fleet Overview' },
      },
      {
        src: '/media/shots/cupola/system.webp',
        label: { zh: '节点图表', en: 'Node Charts' },
      },
      {
        src: '/media/shots/cupola/alerts.webp',
        label: { zh: '告警与事件', en: 'Alerts & Events' },
      },
    ],
  },
  {
    slug: 'rssy',
    index: '15',
    name: 'RSSy',
    repo: 'abcdlsj/rssy',
    version: 'v0.2.0',
    category: 'self-hosted',
    platforms: ['Web (PWA)', 'Docker'],
    icon: '/media/icons/rssy.svg',
    installCmd: 'docker build -t rssy .',
    stack: 'Go · HTML Templates · SQLite / PostgreSQL · Google Reader API',
    license: 'MIT',
    oneLiner: {
      zh: 'Following 关注流与 Buzzing 推荐流双信息流自托管 RSS 阅读器，支持 OPML 迁移、PWA 与 Google Reader API 同步。',
      en: 'A self-hosted dual-stream RSS reader pairing a Following feed with a Buzzing discovery stream, OPML migration, PWA, and Google Reader API sync.',
    },
    summary: {
      zh: '回归正文直读的自托管订阅站，由 Following 关注流与 Buzzing 聚合推荐流组成。居中双栏编辑式排版直接展开原文阅读，右侧轻交互标记已读与收藏；Buzzing 聚合热点源并支持按 For You / Hot / Latest 与来源筛选，兼容 Google Reader API 供第三方客户端同步。',
      en: 'A self-hosted feed reader built for direct reading, pairing a centered editorial Following timeline with a Buzzing discovery stream. Browse subscribed feeds by topic or time window, explore ranked items across curated sources via For You, Hot, and Latest, and sync native clients through the Google Reader API.',
    },
    features: [
      {
        title: { zh: 'Following 编辑式关注流', en: 'Following editorial stream' },
        detail: {
          zh: '居中双栏正文直读，按主题与时间窗口筛选，支持快捷键、星标收藏与浅色 / 深色 / 跟随系统三态切换。',
          en: 'Centered dual-column direct reading with topic and time-window filters, shortcuts, starring, and light/dark/system themes.',
        },
      },
      {
        title: { zh: 'Buzzing 极简推荐流', en: 'Buzzing discovery stream' },
        detail: {
          zh: '聚合热点与社区源，提供 For You / Hot / Latest 视图与左侧来源筛选，兼顾订阅管理与日常发现。',
          en: 'Aggregates curated feeds across For You, Hot, and Latest views with left-rail source filtering alongside your own subscriptions.',
        },
      },
      {
        title: { zh: 'OPML 与 Google Reader API', en: 'OPML & Google Reader API' },
        detail: {
          zh: '支持 OPML 完整导入导出与移动端独立 PWA，并可直接作为桌面与移动端阅读器的同步后端。',
          en: 'Full OPML import/export, standalone mobile PWA support, and a personal sync backend for Google Reader-compatible clients.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/rssy/following-light.webp',
        srcDark: '/media/shots/rssy/following-dark.webp',
        label: { zh: 'Following 关注流', en: 'Following Feed' },
      },
      {
        src: '/media/shots/rssy/buzzing-light.webp',
        srcDark: '/media/shots/rssy/buzzing-dark.webp',
        label: { zh: 'Buzzing 推荐流', en: 'Buzzing Stream' },
      },
    ],
  },
  {
    slug: 'nexo',
    index: '16',
    name: 'Nexo',
    repo: 'abcdlsj/nexo',
    version: 'v0.2.1',
    category: 'self-hosted',
    platforms: ['Linux', 'Web', 'Docker'],
    icon: '/media/icons/nexo.svg',
    installCmd: 'go run . server --config ./config.yaml',
    stack: 'Go · Let’s Encrypt · Cloudflare DNS-01 · Embedded Web UI',
    license: 'MIT',
    oneLiner: {
      zh: '自动签发证书的 HTTPS 反向代理与内置 Web 控制面，支持通配符证书、Docker 标签发现与单路由 OAuth 鉴权。',
      en: 'A sharp HTTPS reverse proxy with automatic wildcard certificates, Docker label discovery, and a built-in operational Web UI.',
    },
    summary: {
      zh: '单二进制集成反向代理、Let’s Encrypt + Cloudflare DNS-01 自动证书签发续期、流量监控与内嵌管理界面。既可用一份 YAML 管理域名与重定向，也可通过单个 Docker 标签自动发布容器路由。',
      en: 'Single-binary reverse proxy combining automatic Let’s Encrypt certificates via Cloudflare DNS-01, YAML or Docker-label routing, per-route GitHub OAuth protection, and an embedded operational UI.',
    },
    features: [
      {
        title: { zh: '自动 HTTPS 与通配符证书', en: 'Automatic wildcard HTTPS' },
        detail: {
          zh: '基于 Cloudflare DNS-01 自动申请并续期单域与泛域名证书，界面实时展示到期余量与健康状态。',
          en: 'Issues and renews individual and wildcard certificates automatically with live expiry tracking in the Web UI.',
        },
      },
      {
        title: { zh: 'YAML 路由与容器标签发现', en: 'YAML & Docker label discovery' },
        detail: {
          zh: '容器加上 `nexo.domain` 标签即可自动上线代理路由，无需反复手改配置文件或重启服务。',
          en: 'Publish container services with a single `nexo.domain` Docker label—no config file edits needed.',
        },
      },
      {
        title: { zh: '内嵌运维看板与安全默认项', en: 'Operational UI & safe defaults' },
        detail: {
          zh: '内置请求量排行、证书状态与配置管理页，管理面默认仅监听本机回环，支持单路由 GitHub OAuth 白名单与限流。',
          en: 'Loopback-only admin UI with live traffic telemetry, rate limits, CSRF protection, and per-route GitHub OAuth allowlists.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/nexo/traffic.webp',
        label: { zh: '流量看板', en: 'Traffic Board' },
      },
      {
        src: '/media/shots/nexo/certs.webp',
        label: { zh: '证书状态', en: 'Certificates' },
      },
      {
        src: '/media/shots/nexo/config.webp',
        label: { zh: '配置管理', en: 'Configuration' },
      },
    ],
  },
  {
    slug: 'weft',
    index: '17',
    name: 'Weft',
    repo: 'abcdlsj/weft',
    version: 'v0.7.4',
    category: 'self-hosted',
    platforms: ['Linux', 'Web (PWA)'],
    icon: '/media/icons/weft.svg',
    installCmd: 'make build && ./weft serve --listen :8787',
    stack: 'Go · SQLite · React · TypeScript · PWA',
    license: 'MIT',
    oneLiner: {
      zh: '多机代理节点与订阅编织器，聚合各主机出站与机场订阅，生成可撤销的统一订阅链接并配移动端优先 PWA 面板。',
      en: 'Weaves proxy nodes across hosts and subscriptions into revocable bundle URLs with a mobile-first PWA control panel.',
    },
    summary: {
      zh: '将分散在多台主机上的 mihomo、Hysteria2、Xray 配置以及第三方订阅统一收敛到一处，按分组和规则集编排成可撤销的订阅链接，同时兼容 Clash / mihomo 与 Shadowrocket，且流量不经 Weft 中转。',
      en: 'Collects outbound nodes from mihomo, Hysteria2, and Xray hosts alongside external subscriptions, publishing clean revocable URLs for both Clash/mihomo and Shadowrocket—while traffic stays direct to your nodes.',
    },
    features: [
      {
        title: { zh: '无公网端口的节点自动采集', en: 'Zero-port node discovery' },
        detail: {
          zh: '轻量 Agent 读取本机代理配置并主动上报，主机轮换密钥或变更配置后订阅内容自动跟进。',
          en: 'A small agent reads local server configs behind NAT and reports changes so rotated keys propagate automatically.',
        },
      },
      {
        title: { zh: '一套规则，双端订阅输出', en: 'One bundle, dual client output' },
        detail: {
          zh: '跨主机挑选节点、绑定统一规则集，一键发布同时适配 Clash / mihomo YAML 与 Shadowrocket 的可撤销链接。',
          en: 'Pick nodes across hosts, attach shared rule profiles, and serve revocable links with per-device pull stats.',
        },
      },
      {
        title: { zh: '移动端优先的安静控制面板', en: 'Mobile-first quiet PWA' },
        detail: {
          zh: '支持亮暗双色与中英切换，首页紧凑状态条一屏呈现主机在线数、可用节点与订阅拉取统计。',
          en: 'Light and dark themes in English and Chinese, pairing a compact status strip with subscription links, host health, and bundle editing.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/weft/subs-light.webp',
        srcDark: '/media/shots/weft/subs-dark.webp',
        label: { zh: '订阅与状态条', en: 'Subscriptions' },
      },
      {
        src: '/media/shots/weft/hosts.webp',
        label: { zh: '主机列表', en: 'Hosts' },
      },
      {
        src: '/media/shots/weft/bundles.webp',
        label: { zh: '节点编排', en: 'Bundles' },
      },
      {
        src: '/media/shots/weft/mobile.webp',
        label: { zh: '移动端 PWA', en: 'Mobile PWA' },
        fit: 'portrait',
      },
    ],
  },
  {
    slug: 'pasty',
    index: '18',
    name: 'Pasty',
    repo: 'abcdlsj/pasty',
    category: 'self-hosted',
    platforms: ['Web', 'Docker'],
    icon: '/media/icons/pasty.svg',
    installCmd: 'go run . -db pastes.db',
    stack: 'Go · SQLite · Embedded Templates',
    license: 'MIT',
    oneLiner: {
      zh: '轻量自托管剪贴板与图床服务，单二进制部署，支持文本与图片分享、纯文本直链及亮暗主题。',
      en: 'A small, self-hosted paste and image sharing service—single binary, SQLite storage, raw text links, and light/dark themes.',
    },
    summary: {
      zh: '没有多余账号体系与复杂依赖的个人在线剪贴板与图床。模板与静态资源全部内嵌在单个二进制中，数据落在一个 SQLite 文件里，开箱支持文本与图片粘贴、Raw 直链与亮暗切换。',
      en: 'A zero-bloat personal pastebin and image host. Templates and assets ship embedded inside a single binary backed by one SQLite file, supporting text and image pastes, raw-only links, and light/dark themes.',
    },
    features: [
      {
        title: { zh: '文本与图片统一分享', en: 'Text & image pastes' },
        detail: {
          zh: '同一入口支持代码片段、配置文本与图片粘贴上传，满足日常跨设备传输与临时图床需求。',
          en: 'Share snippets, config files, and images from one clean form for quick cross-device handoffs.',
        },
      },
      {
        title: { zh: '纯文本直链模式', en: 'Raw-only links' },
        detail: {
          zh: '勾选 Raw only 即可生成不进首页索引的纯文本直链，方便脚本、curl 或配置文件直接拉取。',
          en: 'Generate unlisted raw text URLs with optional filenames for direct `curl` or script fetching.',
        },
      },
      {
        title: { zh: '单二进制与单文件存储', en: 'Single binary & single file' },
        detail: {
          zh: '所有内容与元数据保存在一个 SQLite 数据库文件中，备份和迁移只需拷贝一个文件。',
          en: 'Zero external services—back up or migrate your entire instance by copying one SQLite file.',
        },
      },
    ],
    screenshots: [
      {
        src: '/media/shots/pasty/demo.webp',
        label: { zh: '剪贴板界面', en: 'Paste Workspace' },
      },
    ],
  },
]

export const DESKTOP_APPS = APPS.filter((a) => a.category !== 'self-hosted')
export const SELF_HOSTED_APPS = APPS.filter((a) => a.category === 'self-hosted')

export function getAppBySlug(slug: string): AppEntry | undefined {
  return APPS.find((a) => a.slug === slug)
}
