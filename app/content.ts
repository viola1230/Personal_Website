export type Lang = "zh" | "en";
export type Copy = Record<Lang, string>;
export type StageKind = "live" | "pilot" | "historical" | "concept";

const pair = (zh: string, en: string): Copy => ({ zh, en });

export interface EvidenceItem {
  id: "brands" | "workbench" | "lunawell" | "redskill";
  project: Copy;
  value: Copy;
  unit: Copy;
  secondary: Copy;
  stage: StageKind;
  stageLabel: Copy;
  bullets: Copy[];
  footnote: Copy;
  href: string;
  linkLabel: Copy;
}

export interface BrandHeroVisual {
  id: "daynight" | "book";
  label: Copy;
  file: string;
  alt: Copy;
  caption: Copy;
}

export interface WorkbenchStageNode {
  id: "home" | "intel" | "assets" | "studio" | "review";
  code: string;
  short: Copy;
  title: Copy;
  file: string;
  alt: Copy;
  input: Copy;
  output: Copy;
  gate: Copy;
  summary: Copy;
  screenNote: Copy;
}

export interface StoryboardAngle {
  id: "shade" | "styling" | "mood";
  label: Copy;
  file: string;
  kept: Copy;
  changed: Copy;
  viewerQuestion: Copy;
  caption: Copy;
  alt: Copy;
}

export interface RevisionVersion {
  id: "v1" | "v2";
  label: Copy;
  movie: string;
  poster: string;
  hook: Copy;
  review: Copy;
  note: Copy;
}

export interface JapanPreflightOption {
  id: "rewrite" | "swap" | "keep";
  label: Copy;
  preview: string;
  outcome: Copy;
}

export interface FdeDetailCard {
  id: "logo" | "directions" | "cover-review" | "cover-field" | "workflow" | "launch-kit";
  code: string;
  tag: Copy;
  title: Copy;
  brief: Copy;
  detail: Copy;
  designRule: Copy;
  file: string;
  alt: Copy;
  secondaryFile?: string;
  secondaryLabel?: Copy;
  primaryLabel?: Copy;
  secondaryAlt?: Copy;
}

export interface HandoffField {
  key: Copy;
  value: Copy;
}

export interface HandoffStep {
  step: number;
  short: Copy;
  role: Copy;
  speaker: "user" | "agent" | "human";
  userPrompt?: Copy;
  message: Copy;
  fields?: HandoffField[];
  systemNote: Copy;
  responsibility: Copy;
}

export interface WorkEntry {
  cover: string;
  kind: "renewal" | "film";
  title: Copy;
  label: Copy;
  movie?: string;
  duration?: number;
  images?: string[];
  imageLabels?: Copy[];
  myRole: Copy;
  aiRole: Copy;
  description: Copy;
  alt: Copy;
}

export interface TrackItem {
  code: string;
  title: Copy;
  detail: Copy;
}

export interface PrincipleItem {
  id: string;
  number: string;
  title: Copy;
  belief: Copy;
  practice: Copy;
  breaks: Copy;
}

export const stageLabels: Record<StageKind, Copy> = {
  live: pair("已上线", "Live"),
  pilot: pair("内部试点", "Internal pilot"),
  historical: pair("历史快照", "Historical snapshot"),
  concept: pair("概念原型", "Concept prototype"),
};

export const profile = {
  name: "Viola Huang",
  chineseName: "黄蕙",
  wordmark: "VIOLA HUANG",
  location: pair("上海 / 深圳", "Shanghai / Shenzhen"),
  // Pending owner confirmation on public email scope before production launch.
  email: "viola1230@foxmail.com",
  social: { name: "GitHub", href: "https://github.com/viola1230" },
  role: pair("Marketing Engineer", "Marketing Engineer"),
  languages: pair("中文 · 粤语 · 英语 · 日语 (N1)", "EN · 中文 · 日本語 (N1) · 粵語"),
  toolkit: pair(
    "AI 工作流 · RAG · SQL · Python · Vibe Coding",
    "AI Workflows · RAG · SQL · Python · Vibe Coding",
  ),
  response: pair("通常 48 小时内回复", "Usually replies within 48 hours"),
  resume: {
    available: false,
    heading: pair("完整商业化与品牌履历", "Full commercial & platform track record"),
    en: {
      href: "/docs/Viola-Huang-Resume-EN.pdf",
      label: pair("英文简历 PDF（定稿中）", "Resume PDF (EN · finalizing)"),
    },
    zh: {
      href: "/docs/Viola-Huang-Resume-ZH.pdf",
      label: pair("中文简历 PDF（定稿中）", "Resume PDF (ZH · finalizing)"),
    },
    note: pair(
      "包含腾讯、小红书、淘宝直播、Amazon Global Selling 与 UniSleep 完整商业化及品牌实战经历。定稿 PDF 上线前可通过下方邮箱直接索取。",
      "Includes platform monetization and brand P&L details across Tencent, Xiaohongshu, Taobao Live, Amazon Global Selling, and UniSleep. Available by email while the final PDF is being published.",
    ),
  },
  bio: [
    pair(
      "我是黄蕙（Viola Huang），常驻上海与深圳的 Marketing Engineer。在搭建 AI 创意生产线与对话 Agent 之前，我有超过 10 年平台商业化与跨境增长产品经验（先后任职于腾讯、小红书、淘宝直播与 Amazon Global Selling），也曾联合创立睡眠品牌 UniSleep，从 0 到 1 负责全盘 P&L、数字化基建与全渠道增长。",
      "I am Viola Huang (黄蕙), a Marketing Engineer based between Shanghai and Shenzhen. Before building AI creative pipelines and conversational agents, I spent over a decade scaling commercial ad products and cross-border growth mechanisms at Tencent, Xiaohongshu, Taobao Live, and Amazon Global Selling—and co-founded the sleep-wellness brand UniSleep from zero to full P&L and retail distribution.",
    ),
    pair(
      "如今，我通过品牌数字化工作室与独立产品实践，把商业化判断、视觉审美与工程落地合二为一，支持普通话、粤语、英语与日语（JLPT N1）跨市场协作，帮助团队把一次性的营销经验做成可持续运转的系统。完整的平台商业化与品牌履历，请见下方中英文简历。",
      "Today, through my brand-digitization studio and independent product builds, I combine commercial rigor, visual taste, and hands-on engineering—working across Mandarin, Cantonese, English, and Japanese (JLPT N1)—to turn marketing judgment into systems teams can run every day. For the full commercial track record, see my resume below.",
    ),
  ],
};

export const hero = {
  name: "VIOLA",
  tagline: pair(
    "用工程思维做营销，用营销结果验系统——\n把品牌创意、增长判断与 AI 工作流，做成能持续运转的产品。",
    "I engineer marketing into systems — turning brand craft, growth judgment, and AI workflows into products that ship and compound.",
  ),
  intro: pair(
    "从品牌视觉系统、内容生产工作台、健康管理对话 Agent 到跨媒介产品首发，我把审美标准、审稿规则与增长反馈放进同一套可复用的工作系统。",
    "From brand visual systems and daily content workbenches to RAG health agents and cross-channel launches, I build marketing infrastructure where taste, review rules, and measurable output live in the same loop.",
  ),
  primaryCta: pair("查看实战案例", "Explore Cases"),
  secondaryCta: pair("精选作品", "Selected Work"),
  hint: pair("悬停拨动 · 长按解构并回聚", "Hover to ripple · Hold to deconstruct"),
  still: pair("当前为静态肖像模式", "Static portrait mode active"),
  play: pair("恢复动效", "Resume motion"),
  pause: pair("暂停动效", "Pause motion"),
  demo: pair("演示交互", "Demo"),
  stopDemo: pair("恢复静态", "Reset"),
};

export const navLinks = [
  { id: "brand-design", label: pair("品牌", "Brands") },
  { id: "workbench", label: pair("工作台", "Workbench") },
  { id: "work", label: pair("作品", "Work") },
  { id: "method", label: pair("方法", "Method") },
  { id: "about", label: pair("关于", "About") },
];

export const outcomesMeta = {
  eyebrow: pair("03 · AI 实战证据", "03 · AI Outcomes"),
  heading: pair(
    "从产品经理到营销工程师，让AI干得了营销全链路上的专业的活",
    "From product manager to marketing engineer — making AI execute real marketing work end to end",
  ),
  subtitle: pair(
    "覆盖品牌视觉、自用内容工作台、客户交付 Agent 与消费级传播 Skill 四条实战链路，每个结果都标明真实阶段与口径。",
    "Four shipped tracks across brand identity, self-built content tooling, client-facing health agents, and viral consumer skills — each paired with its real stage.",
  ),
};

export const evidenceItems: EvidenceItem[] = [
  {
    id: "brands",
    project: pair("2 个品牌的设计", "Two brand identities"),
    value: pair("2", "2"),
    unit: pair("个完整品牌体系", "brand systems"),
    secondary: pair("toC 轻奢 · toB 社区", "toC luxury · toB community"),
    stage: "live",
    stageLabel: pair("已上线 · 独立主导", "Live · Solo-led"),
    bullets: [
      pair("轻奢丝袜品牌黑桃丝 Spade Noir", "Spade Noir — quiet-luxury hosiery brand"),
      pair("前沿 FDE 社区", "FDE Space — frontier AI practitioner community"),
    ],
    footnote: pair(
      "黑桃丝账号矩阵累计 5 万粉、日均 5 条视频；FDE Space 建立商业与技术平衡的 toB 视觉规范。",
      "Spade Noir sustains 50K followers at 5 videos/day; FDE Space balances B2B clarity with technical credibility.",
    ),
    href: "#brand-design",
    linkLabel: pair("查看两个品牌", "View brand design"),
  },
  {
    id: "workbench",
    project: pair("自用的内容生产工作台", "Self-built content workbench"),
    value: pair("5/天", "5/day"),
    unit: pair("条视频 · 跨媒介 GTM", "videos · full GTM kit"),
    secondary: pair("toC 日产 + toB 首发", "toC daily + toB launch"),
    stage: "pilot",
    stageLabel: pair("自用运行 · 内部试点", "Daily use · Pilot"),
    bullets: [
      pair("支撑 toC 消费品牌的日常图片/视频内容生产", "Powers daily photo and video output for a consumer brand"),
      pair("输出办公协作产品 Workspace 的全套 GTM 策略、内容", "Delivers full GTM strategy and launch content for Workspace"),
    ],
    footnote: pair(
      "从热点情报、素材缺口矩阵到预检阻断与人工签审；Workspace 当前为 8 人内部试点。",
      "Covers trend intake, SKU gap tracking, pre-flight blocks, and sign-off. Workspace is in an 8-user internal pilot.",
    ),
    href: "#workbench",
    linkLabel: pair("查看工作台链路", "Inspect workbench"),
  },
  {
    id: "lunawell",
    project: pair("向客户交付的医疗健康 Agent", "Client healthcare agent"),
    value: pair("150", "150"),
    unit: pair("人调研 → 已上线", "surveyed → live"),
    secondary: pair("DeepSeek + RAG Agent", "DeepSeek + RAG Agent"),
    stage: "live",
    stageLabel: pair("已上线 · 健康 Agent", "Live · Health agent"),
    bullets: [
      pair("迹测品牌的健康管理对话 Agent", "Lunawell conversational health management agent"),
    ],
    footnote: pair(
      "串联 150 人市场调研、全天候追问补齐、权威知识检索、档案沉淀与咨询师人机协同。",
      "Connects 150-respondent research, 24/7 intake, vetted RAG retrieval, profiling, and consultant review.",
    ),
    href: "#healthcare-agent",
    linkLabel: pair("查看医疗健康 Agent", "Inspect health agent"),
  },
  {
    id: "redskill",
    project: pair("让创意传播起飞", "Making creative work spread"),
    value: pair("Top 50", "Top 50"),
    unit: pair("小红书 Skill 榜单", "Xiaohongshu Skill chart"),
    secondary: pair("第 45 名 · 740 人 · 992 调用", "#45 · 740 users · 992 calls"),
    stage: "historical",
    stageLabel: pair("历史快照", "Historical snapshot"),
    bullets: [
      pair("小红书 skill top50", "Xiaohongshu Skill Top 50"),
    ],
    footnote: pair(
      "使用 Codex 独立开发的消费级 Skill，数据取自历史榜单截图（统计日期待补）。",
      "Consumer skill built solo with Codex. Figures from a historical leaderboard screenshot (date pending verification).",
    ),
    href: "#redskill",
    linkLabel: pair("查看榜单快照", "View snapshot"),
  },
];

export const brandVisual = {
  eyebrow: pair("04 · 品牌视觉设计", "04 · Brand Visual Design"),
  brandName: pair("黑桃丝 Spade Noir", "Spade Noir"),
  title: pair(
    "黑桃丝Spade Noir：把市场洞察轻松变成品牌视觉，低成本达成5万粉丝",
    "Spade Noir: Turning market insight into brand visuals — 50K followers at low cost",
  ),
  stageLabel: pair("已上线 · 独立运营", "Live · Solo operator"),
  narrative: pair(
    "丝袜在社媒极易滑向暧昧符号或低价促销误读。基于真实消费洞察，我在第一触点隐去黑桃图形，以纯字标、墨黑底色与克制金纱重塑都市女性「白昼通勤、入夜赴约」的时装衣橱——用轻量化 AI 视觉体系替代昂贵棚拍，低成本支撑账号矩阵 5 万粉与日均 5 条视频更新。",
    "On social feeds, hosiery quickly gets misread as novelty cliché or discount noise. Grounded in buyer insight, I stripped literal spade symbols from first touchpoints—rebuilding recognition around pure typography, dark editorial tone, and a day-to-night urban wardrobe. A lean AI visual system replaces heavy studio shoots, sustaining 50K followers at 5 videos/day.",
  ),
  keyPointLabel: pair("核心判断", "Key insight"),
  keyPoint: pair(
    "先读懂品类误读与审美边界，再让 AI 稳定延展品牌大片——视觉升级不止于好看，而是让每一次日更都以极低成本复利品牌认知。",
    "Fix the category misread before scaling AI frames—brand design pays off when every daily post compounds recognition at minimal shoot cost.",
  ),
  stats: [
    { value: pair("5 万", "50K"), label: pair("账号矩阵粉丝", "followers") },
    { value: pair("5 条/天", "5/day"), label: pair("日均视频更新", "daily videos") },
    { value: pair("18 页", "18 pp"), label: pair("暗夜品牌书", "brand book") },
  ],
  nextWorkbenchCta: pair("看背后的内容生产工作台", "See the content workbench"),
  browseWorksCta: pair("看完整品牌书与短片作品", "Browse brand book & films"),
  visuals: [
    {
      id: "daynight",
      label: pair("日夜穿搭与极简包装", "Day-to-night & pack"),
      file: "sn-day-night.jpg",
      alt: pair(
        "黑桃丝日夜换鞋穿搭对照与极简去符号暗夜包装",
        "Spade Noir day-to-night styling comparison and symbol-free dark packaging",
      ),
      caption: pair(
        "同一双透黑丝袜横跨白昼乐福鞋通勤与入夜细跟赴约，第一触点与包装仅留纯字标与细金纱（含 AI 概念示意，具体以实物为准）。",
        "One sheer pair crossing from daytime loafers to evening slingbacks, paired with symbol-free matte packaging (includes AI concept visuals).",
      ),
    },
    {
      id: "book",
      label: pair("18 页暗夜品牌书封面", "Brand book cover"),
      file: "sn-book-cover.jpg",
      alt: pair("黑桃丝 18 页暗夜品牌书封面", "Spade Noir 18-page dark editorial brand book cover"),
      caption: pair(
        "以「名在字里，形在纱里」统领 01 底色 / 02 分寸 / 03 织造 / 04 步态四章视觉与文案规范。",
        "Anchored on “name in the type, form in the sheer,” unifying four chapters of dark editorial visual and copy rules.",
      ),
    },
  ] as BrandHeroVisual[],
};

export const workbenchSection = {
  eyebrow: pair("05 · 内容生产工作台", "05 · Content Production Workbench"),
  title: pair(
    "一套自用的内容生产工作台，把灵感、素材、预检与签审串成可点击链路",
    "A self-built content workbench linking intake, assets, pre-flight checks, and sign-off",
  ),
  subtitle: pair(
    "点击下方 5 个核心环节，查看黑桃丝工作台真实界面如何流转——同时支撑 toC 消费品牌日更与 toB 协作产品 Workspace 的首发内容。",
    "Click any of the five workflow stages below to trace how the live demo moves from daily queue to final sign-off—backing both toC output and Workspace GTM assets.",
  ),
  stageLabel: pair("自用工作台 · 可交互 Demo 实拍", "Daily studio · Interactive demo"),
  expandLabel: pair("放大查看界面", "Expand screenshot"),
  inputLabel: pair("输入", "Input"),
  outputLabel: pair("产出", "Output"),
  gateLabel: pair("人工 / 规则把关", "Gate / check"),
  nodes: [
    {
      id: "home",
      code: "01",
      short: pair("今日工作台", "Daily Queue"),
      title: pair("01 · 今日工作台：交付队列与竞品监控总览", "01 · Daily Queue: Output status & rival watch"),
      file: "wb-01-home.jpg",
      alt: pair("黑桃丝内容工作台今日工作台界面截图", "Spade Noir content workbench daily queue screenshot"),
      input: pair("当日发布排期、竞品账号与关键词清单", "Daily publishing schedule, rival accounts & keywords"),
      output: pair("15s 混剪 / 9 页图文双线交付卡 + 用量分账", "Paired 15s video / 9-slide tasks + usage ledger"),
      gate: pair("模板与本地选材 0 Token，配音与生图单独计量", "Zero-token templates separated from paid generation"),
      summary: pair(
        "打开工作台第一眼看清两件事：今天要交哪些双线内容、卡在哪一步，以及哪些竞品需要人工补录单帖；同时实时显示当日模拟 Token 与费用。",
        "One morning view shows every paired deliverable, its exact blocker across six stages, which rivals need manual review, and daily token cost.",
      ),
      screenNote: pair("可交互产品 Demo 截图 · 示例数据，不上传、不扣费", "Interactive demo capture · sample data only"),
    },
    {
      id: "intel",
      code: "02",
      short: pair("情报与选题", "Intel & Topics"),
      title: pair("02 · 情报与选题：热词看板一键转选题", "02 · Intel & Topics: Hot terms to briefs"),
      file: "wb-02-intel.jpg",
      alt: pair("黑桃丝内容工作台情报与选题热词看板截图", "Spade Noir workbench trend intelligence screenshot"),
      input: pair("7 日品类热词样本、人工补录的竞品高互动笔记", "7-day category terms & manually logged rival posts"),
      output: pair("按增速、样本量与购买意图排序的可立项选题", "Topics ranked by momentum, volume & buyer intent"),
      gate: pair("仅分析已补录笔记，账号动态保留人工核看", "Analyzes logged posts only; humans verify updates"),
      summary: pair(
        "围绕「通勤穿搭 / 波点袜 / 肤色选择 / 面料细节」跟踪增速与购买意图占比，看中的热词或笔记一键转为双线制作选题，省掉反复抄表。",
        "Tracks trend growth, sample counts, and purchase-intent share across core hosiery terms—converting strong signals into paired briefs in one click.",
      ),
      screenNote: pair("可交互产品 Demo 截图 · 7 日示例样本", "Interactive demo capture · 7-day sample dataset"),
    },
    {
      id: "assets",
      code: "03",
      short: pair("素材资产库", "Asset Library"),
      title: pair("03 · 素材资产库：12 SKU 素材缺口矩阵", "03 · Asset Library: 12-SKU coverage matrix"),
      file: "wb-03-assets.jpg",
      alt: pair("黑桃丝内容工作台素材资产库与缺口矩阵截图", "Spade Noir workbench SKU asset gap matrix screenshot"),
      input: pair("私有 Google Drive 增量扫描与人工实拍入库", "Incremental Google Drive scans & verified shoots"),
      output: pair("平铺 / 细节 / 场景 / 锚点包缺口红黄绿矩阵", "Flat-lay / detail / scene / anchor gap matrix"),
      gate: pair("跳过已核验旧目录，未核验新片不得进入优先池", "Unverified clips stay quarantined before production"),
      summary: pair(
        "在动工前一眼看清 12 个 SKU 缺什么画面——哪款「极光波点」还缺场景照、哪款「山茶花」缺平铺图，避免开拍或生成到一半才发现断料。",
        "Shows exact visual gaps across 12 SKUs before editing begins—spot missing scenes or anchor packs immediately instead of discovering shortages mid-cut.",
      ),
      screenNote: pair("可交互产品 Demo 截图 · 增量比对仅手动触发", "Interactive demo capture · manual incremental sync"),
    },
    {
      id: "studio",
      code: "04",
      short: pair("制作工坊", "Studio & QA"),
      title: pair("04 · 制作工坊：生成前预检自动拦截冲突", "04 · Studio: Pre-flight conflict blocking"),
      file: "wb-04-studio.jpg",
      alt: pair("黑桃丝内容工作台制作工坊与生成前预检阻断截图", "Spade Noir workbench production studio pre-flight screenshot"),
      input: pair("选题脚本、6 镜分镜槽位与商品锚点包", "Brief script, 6-shot storyboard slots & SKU anchors"),
      output: pair("冲突阻断提示、一键改场景方案与小红书预览", "Blocking alerts, one-click fixes & live feed preview"),
      gate: pair("规则拦截示例：「JK 风仅限约会或聚会」未改禁止合成", "Rule gate blocks off-occasion styling before rendering"),
      summary: pair(
        "把品牌审美真正写进代码：合成前自动检查素材是否核验、场景与款型是否冲突、近 14 天首帧是否重复；拦截后提供一键换材或改场景，再继续出片。",
        "Turns taste into code: pre-flight checks catch unverified footage, occasion mismatches, and repeated opening frames—blocking renders until resolved.",
      ),
      screenNote: pair("可交互产品 Demo 截图 · 已建立选题状态", "Interactive demo capture · populated topic state"),
    },
    {
      id: "review",
      code: "05",
      short: pair("签审与导出", "Review & Export"),
      title: pair("05 · 签审与导出：小红书安全区与三道人工审核", "05 · Review & Export: Safe-zone & 3-gate sign-off"),
      file: "wb-05-review.jpg",
      alt: pair("黑桃丝内容工作台签审与导出界面截图", "Spade Noir workbench sign-off and export screenshot"),
      input: pair("待签审的 15s 竖版混剪 / 9 页图文草稿", "Draft 15s vertical video or 9-slide carousel"),
      output: pair("双列发现页 / 安全区预览 + 可导出发布清单", "Feed crop & safe-zone QA + exportable launch checklist"),
      gate: pair("事实与产品 / 视觉与尺度 / 价值与转化三项签字解锁", "Locked until factual, visual & conversion checks pass"),
      summary: pair(
        "导出前切到竖屏、双列发现页与安全区叠层验稿，再依次通过「事实与产品 / 视觉与尺度 / 价值与转化」三道人工审核；发布动作始终交由人工完成。",
        "Preview vertical feed crops and UI safe zones before clearing three human gates—factual accuracy, visual standard, and conversion clarity. Publishing stays human-owned.",
      ),
      screenNote: pair("可交互产品 Demo 截图 · 示例清单，人工发布", "Interactive demo capture · human-owned publish"),
    },
  ] as WorkbenchStageNode[],
  proofsHeading: pair("按需深潜：三条已沉淀的规则与改稿样本", "Deep dive on demand: three rule & revision proofs"),
  proofsHint: pair(
    "展开任一抽屉，查看工作台背后的单变量分镜控制、V1→V2 短片改稿对照，以及日本市场导出前预检原型。",
    "Expand any drawer below to inspect angle isolation, V1-to-V2 video revision, or the proposed Japan localization check.",
  ),
  expandAllProofs: pair("全部展开", "Expand all"),
  collapseAllProofs: pair("全部收起", "Collapse all"),
  storyboardDrawerTitle: pair("同一张参考图，怎么测出三种开场钩子？", "One locked garment frame, three opening hooks"),
  storyboardDrawerMeta: pair("交互分镜 · 《极光果冻纯色》色泽 / 搭配 / 氛围", "Interactive boards · Aurora Jelly Sheer"),
  storyboardHeading: pair("《极光果冻纯色》三视角分镜切换", "Aurora Jelly Sheer — Three Opening Angles"),
  storyboardHint: pair(
    "锁定同一张棕裙参考帧，仅切换开篇视角。方向键预览，Enter 确认；保留完整分镜比例。",
    "Same brown-dress garment anchor, three distinct hooks (arrow keys preview, Enter commits). Boards stay uncropped.",
  ),
  storyboards: [
    {
      id: "shade",
      label: pair("色泽", "Shade"),
      file: "product.jpg",
      kept: pair("同一棕裙参考帧与果冻透肤光泽", "Brown-dress silhouette & sheer jelly sheen"),
      changed: pair("近景透肤度与真实底色还原", "Close-range translucency & true undertone"),
      viewerQuestion: pair("“这个色号上腿后到底透不透、显不显质感？”", "“What does this sheer tone actually look like against skin?”"),
      caption: pair(
        "保持棕裙参考不变，将镜头重心拉向光线折射与肤色过渡，第一时间打消细节党对色差的顾虑。",
        "Keeps the brown-dress anchor intact while shifting framing to light refraction and skin-tone clarity for detail-driven shoppers.",
      ),
      alt: pair("极光果冻纯色色泽视角分镜：突出透肤质感与真实底色", "Aurora Jelly Sheer storyboard — Shade angle focusing on sheer tone and surface sheen"),
    },
    {
      id: "styling",
      label: pair("搭配", "Styling"),
      file: "outfit.jpg",
      kept: pair("同一棕裙参考帧与果冻透肤光泽", "Brown-dress silhouette & sheer jelly sheen"),
      changed: pair("整体穿搭比例与鞋履呼应", "Full-look proportion & shoe pairing"),
      viewerQuestion: pair("“买回去该配什么裙子和鞋，才不会显老气？”", "“How do I style this cleanly without overthinking?”"),
      caption: pair(
        "沿用同一棕裙参考，将开篇视角切到全身比例与配色呼应，给出拿来就能照穿的搭配答案。",
        "Retains the identical brown-dress reference while opening on outfit balance, helping viewers picture an immediately wearable look.",
      ),
      alt: pair("极光果冻纯色搭配视角分镜：展示整体廓形与鞋裙搭配", "Aurora Jelly Sheer storyboard — Styling angle showing outfit silhouette and pairing"),
    },
    {
      id: "mood",
      label: pair("氛围", "Mood"),
      file: "mood.jpg",
      kept: pair("同一棕裙参考帧与果冻透肤光泽", "Brown-dress silhouette & sheer jelly sheen"),
      changed: pair("杂志感空间光影与情绪节奏", "Editorial lighting, pace & spatial atmosphere"),
      viewerQuestion: pair("“这个品牌整体是什么审美气质？”", "“What kind of aesthetic world does this brand belong to?”"),
      caption: pair(
        "在不改变单品真实色泽的前提下，切换为克制松弛的午后光影氛围，强化品牌辨识度与收藏意愿。",
        "Preserves garment truth inside a quieter, sunlit editorial setting—built for brand recall and organic saves.",
      ),
      alt: pair("极光果冻纯色氛围视角分镜：呈现温柔克制的杂志感情绪", "Aurora Jelly Sheer storyboard — Mood angle highlighting warm editorial atmosphere"),
    },
  ] as StoryboardAngle[],
  revisionDrawerTitle: pair("一次审稿否决，怎么沉淀成下一条的规则？", "How one rejected cut becomes a reusable rule"),
  revisionDrawerMeta: pair("视频对照 · 《极光波点》V1 通勤 → V2 柔光波点", "Video diff · Aurora Dots V1 to V2"),
  revisionHeading: pair("《极光波点》V1 → V2 改稿对照", "Aurora Dots — V1 to V2 Revision Diff"),
  revisionDisclaimer: pair(
    "内部编辑改稿对照，非线上投放 A/B 测试；切换时自动暂停上一条影片并从 0 秒开始。",
    "Internal editorial revision, not a live paid-ad A/B test. Switching pauses the previous clip and starts at 0s.",
  ),
  revisions: [
    {
      id: "v1",
      label: pair("V1 · 通勤", "V1 · Commute"),
      movie: "before.mp4",
      poster: "aurora.jpg",
      hook: pair(
        "「通勤」切入：强调波点丝袜的日常上班穿搭与实用感。",
        "“Everyday commute styling with polka-dot tights — office-ready and practical.”",
      ),
      review: pair(
        "与品牌调性错位。套用泛化「通勤」语境掩盖了产品最核心的微光与纹理层次，前三秒缺乏视觉抓手。",
        "Off-brand and generic. Framing textured hosiery around a plain commute hides its signature shimmer and loses attention in the first three seconds.",
      ),
      note: pair(
        "纹理类单品优先以「距离带来的视觉层次反差」开篇，禁用空泛日常场景标签。",
        "Lead textured SKUs with visible distance-to-detail contrast rather than generic daily-occasion labels.",
      ),
    },
    {
      id: "v2",
      label: pair("V2 · 柔光波点", "V2 · Soft-glow dots"),
      movie: "after.mp4",
      poster: "aurora.jpg",
      hook: pair(
        "「远看柔光、近看波点」：用景别推进呈现材质层次，让细节在动态中自然显影。",
        "“Soft shimmer from afar, crisp polka dots up close — let distance reveal the texture.”",
      ),
      review: pair(
        "开篇钩子紧扣真实上身质感。由远及近的景别变化稳住高级感，显著优于泛化实用口号。",
        "Hook matches product truth. Distance-to-closeup pacing anchors the brand mood and outperforms generic utility copy.",
      ),
      note: pair(
        "若后续确需拍通勤版，必须更换符合场景的造型照并重新核对色号。",
        "Future commute cuts require occasion-matched styling frames plus a shade check.",
      ),
    },
  ] as RevisionVersion[],
  japanPreflight: {
    title: pair("日本市场导出前场景冲突预检", "Japan Market Pre-flight Context Check"),
    badge: pair("概念原型 · 尚未上线", "Concept prototype · Not yet launched"),
    intro: pair(
      "面向出海日本素材的导出前预检构想：在正式投放前自动识别文案场景与当地职场着装礼仪的冲突，避免跨文化违和。",
      "A proposed localization guardrail for exporting Chinese brand creatives to Japan—flagging dress-code and occasion mismatches before media spend.",
    ),
    samplePrompt: "「通勤コーデに、水玉タイツを。」",
    sampleGloss: pair("直译：「通勤穿搭，配波点丝袜。」", "Literal meaning: “Pair polka-dot tights with your commute outfit.”"),
    sampleConflict: pair(
      "在日本偏保守的职场通勤语境（通勤コーデ）中，波点图案丝袜较易被视作不合时宜的办公着装，直接套用存在点击违和或评论区争议风险。",
      "In conservative Japanese office dress codes (通勤コーデ), patterned polka-dot tights can read as off-occasion next to sheer nude or solid black—risking awkward clicks.",
    ),
    boundaryNote: pair(
      "仅作概念原型展示：面向出海本地化审稿的规则构想，尚未上线执行，不产生真实导出或通过结论。",
      "Concept prototype only — designed as a localization QA specification, not yet deployed in live production.",
    ),
    options: [
      {
        id: "rewrite",
        label: pair("改文案", "Rewrite copy"),
        preview: "遠目にはほのかなツヤ。近づくと、小さなドット。",
        outcome: pair(
          "将日文场景词从「通勤」改为周末出街、看展或约会语境（休日コーデ / お出かけ）。",
          "Shift Japanese phrasing from office commute (通勤) to weekend gallery, café, or date-night occasions (休日コーデ / お出かけ).",
        ),
      },
      {
        id: "swap",
        label: pair("换画面", "Swap visual"),
        preview: "通勤コーデに、水玉タイツを。（待替换为纯色透肤通勤造型照）",
        outcome: pair(
          "保留通勤文案，将画面单品替换为更契合日本职场习惯的纯色透肤款。",
          "Keep the commute angle but swap in a sheer solid SKU aligned with local office norms.",
        ),
      },
      {
        id: "keep",
        label: pair("保留复核", "Hold for review"),
        preview: "通勤コーデに、水玉タイツを。（移交母语审校复核）",
        outcome: pair(
          "若有意做先锋时尚反差测试，先挂起并交由目标市场母语审校复核后再决定是否导出。",
          "Route to a native-market reviewer before export when intentionally testing a bold editorial contrast.",
        ),
      },
    ] as JapanPreflightOption[],
  },
  workspace: {
    eyebrow: pair("工作台同源产出 · toB 首发案例", "Workbench extension · toB GTM"),
    title: pair("Workspace：全套 GTM 策略与跨媒介首发内容", "Workspace: Full GTM strategy & launch kit"),
    stageLabel: pair("内部试点 · 8 人使用", "Internal pilot · 8 users"),
    summary: pair(
      "同一套内容工程方法也支撑办公协作产品 Workspace——从产品 GTM 定位、8 人内部试运行期的需求反馈回收，到竖版 / 横版演示片与小红书 6 图首发内容。",
      "The same workflow supports Workspace, our team AI collaboration product—covering GTM positioning, feedback synthesis across 8 internal users, dual-aspect demo films, and a 6-card launch carousel.",
    ),
    boundary: pair(
      "实拍边界：演示视频统一截止于「核对分工」预览界面；首发素材包当前用于 8 人内部试点验证。",
      "Capture boundary: live recording intentionally stops at task-assignment preview (“核对分工”). Prepared for internal pilot validation.",
    ),
    formats: [
      {
        id: "portrait" as const,
        label: pair("30s 竖版", "30s Portrait"),
        movie: "wsV.mp4",
        poster: "wsVcover.jpg",
        note: pair(
          "面向移动端竖屏信息流（小红书/短视频）剪辑，快节奏展示多角色 AI 如何协同拆解与核对分工。",
          "Edited for vertical mobile feeds — fast hook showing how multi-agent tasks stay aligned.",
        ),
      },
      {
        id: "landscape" as const,
        label: pair("42s 横版", "42s Landscape"),
        movie: "wsH.mp4",
        poster: "wsHcover.jpg",
        note: pair(
          "面向官网落地页与团队演示场景，完整展现从需求输入到核对分工预览的桌面界面上下文。",
          "Edited for landing pages and walkthroughs — wider UI context from brief to task-assignment preview.",
        ),
      },
    ],
    kitItems: [
      pair("30s 竖版社交演示片", "30s Portrait social cut"),
      pair("42s 横版产品讲解片", "42s Landscape walkthrough"),
      pair("小红书 6 图首发图文", "6-card social carousel"),
      pair("AI 概念插画", "AI system illustration"),
    ],
  },
};

export const galleryMeta = {
  eyebrow: pair("06 · 黑桃丝品牌升级与短片", "06 · Brand Renewal & Films"),
  heading: pair("精选作品", "Selected Work"),
  subtitle: pair(
    "从 18 页暗夜品牌书、6 页 Token 设计规范与小红书发前核验包，到 15 秒核心短片——完整呈现品牌升级与日常创意生产。",
    "From an 18-page brand book, 6-page design-token spec, and Xiaohongshu pre-flight QA kit to 15-second flagship films.",
  ),
};

export const works: WorkEntry[] = [
  {
    cover: "sn-book-cover",
    kind: "renewal",
    title: pair("18 页暗夜品牌书", "18-Page Brand Book"),
    label: pair("品牌升级", "Brand book"),
    images: ["sn-book-cover", "sn-book-philosophy", "sn-book-spectrum", "sn-book-woman", "sn-book-overview"],
    imageLabels: [
      pair("封面", "Cover"),
      pair("品牌理念", "Philosophy"),
      pair("黑的三重光感", "Noir Spectrum"),
      pair("都市衣橱", "The Woman"),
      pair("18 页总览", "Full Spread"),
    ],
    myRole: pair("品牌重塑、四章叙事架构、文案定调与暗夜版式把控", "Brand repositioning, 4-chapter narrative, copy, dark editorial direction"),
    aiRole: pair("基于锁定模特与鞋履 Token 生成概念试片并辅助版式编排", "Concept imagery anchored to model/shoe tokens with structured editorial assembly"),
    description: pair("以「名在字里，形在纱里」为核心原则，完整建立 01 底色 / 02 分寸 / 03 织造 / 04 步态四章体系与「哑光黑 · 缎光黑 · 极光黑」选款菜单（画面为 AI 视觉概念示意，具体款式与色泽以实物为准）。", "Anchored on “name in the type, form in the sheer,” organizing 4 chapters and the Matte / Satin / Aurora Noir selection system. Visuals are AI concept studies; final specs follow physical products."),
    alt: pair("黑桃丝 18 页暗夜品牌书封面与精选内页", "Spade Noir 18-page dark editorial brand book cover and selected spreads"),
  },
  {
    cover: "sn-book-woman",
    kind: "renewal",
    title: pair("都市衣橱暗夜大片", "Urban Wardrobe Editorial"),
    label: pair("视觉基因", "Visual signature"),
    images: ["sn-book-woman", "sn-book-slogan", "sn-book-signature"],
    imageLabels: [
      pair("她的衣橱", "The Woman"),
      pair("品牌口号", "Slogan"),
      pair("暗夜三种识别", "Signature"),
    ],
    myRole: pair("时装语境定义、近轴直闪布光口径与模特形象统一", "Editorial positioning, on-axis flash lighting direction, model consistency"),
    aiRole: pair("围绕统一模特与定制鞋履 Token 扩展都市暗夜穿搭画面", "Consistent dark-editorial wardrobe frames generated from locked model and shoe tokens"),
    description: pair("把丝袜拉回 18–40 岁都市女性的利落时装语境——字标立名、金纱走线、直闪刻画（AI 视觉概念示意，极光波点仅限聚会约会场景）。", "Reframing hosiery inside sharp urban dressing through pure typography, champagne-gold thread lines, and crisp flash photography. AI concept visuals."),
    alt: pair("黑桃丝都市衣橱暗夜时装大片与品牌视觉基因", "Spade Noir urban wardrobe editorial and visual signature plates"),
  },
  {
    cover: "sn-day-night",
    kind: "renewal",
    title: pair("日夜切换与极简包装", "Day-to-Night & Packaging"),
    label: pair("包装与场景", "Packaging"),
    images: ["sn-day-night", "sn-xhs-pack"],
    imageLabels: [
      pair("日夜换鞋对照", "Day to Night"),
      pair("极简暗夜袋身", "Minimal Pack"),
    ],
    myRole: pair("日夜双场景企划与 L0 去符号哑黑包装设计口径", "Day-to-night scenario planning and symbol-free matte-black packaging spec"),
    aiRole: pair("生成日间乐福鞋与入夜尖头细跟对照及哑黑袋身视觉示意", "Dual-shoe styling comparisons and matte-black packaging mockups"),
    description: pair("同一双透黑丝袜，白日配乐福鞋通勤、入夜换黑金尖头细跟赴约；包装采用墨黑哑膜、纯字标与侧边细金纱，隐去多余符号与标价。", "One sheer black pair crossing from daytime loafers to evening slingbacks, paired with minimal matte-black packaging carrying only the wordmark and a fine gold thread."),
    alt: pair("黑桃丝日夜换鞋穿搭对照与极简暗夜包装设计", "Spade Noir day-to-night styling comparison and minimal dark packaging"),
  },
  {
    cover: "sn-spec-tokens",
    kind: "renewal",
    title: pair("6 页规范与 Token 系统", "6-Page Token Spec"),
    label: pair("视觉工程", "Design system"),
    images: ["sn-spec-tokens", "sn-spec-sku", "sn-spec-wordmark", "sn-spec-palette", "sn-spec-overview"],
    imageLabels: [
      pair("模特与鞋履 Token", "Model & Shoe"),
      pair("SKU Token 与色卡", "SKU & Color SOP"),
      pair("纯字标与头像", "Wordmark"),
      pair("墨黑配色与字号", "Palette & Type"),
      pair("6 页总览", "6-Page Overview"),
    ],
    myRole: pair("去黑桃符号规范、双灰卡色准校准流程与视觉资产基准定义", "Symbol-free governance, dual-gray-card color calibration SOP, visual asset benchmarks"),
    aiRole: pair("围绕统一人物、鞋履与 4 款核心单品基准做可复现的视觉延展", "Repeatable asset production anchored to locked model, shoe, and 4 core SKU references"),
    description: pair("把审美落成可复现的工程规范：覆盖小尺寸头像清晰度核验、墨黑与细金纱严格配比、统一人物鞋履基准，以及实拍双灰卡色准校准流程。", "Engineering-grade brand governance: small-avatar legibility checks, strict palette ratios, locked garment references, and dual-gray-card color-calibration SOPs."),
    alt: pair("黑桃丝 6 页视觉设计规范与 Design Token 资产系统", "Spade Noir 6-page visual guidelines and design token system"),
  },
  {
    cover: "sn-xhs-pin01",
    kind: "renewal",
    title: pair("小红书升级与发前核验", "XHS Renewal & QA Board"),
    label: pair("社媒落地", "Social launch"),
    images: ["sn-xhs-pin01", "sn-xhs-profile", "sn-xhs-qa", "sn-xhs-14slides"],
    imageLabels: [
      pair("置顶 01 封面", "Pin 01 Cover"),
      pair("主页实景预览", "Profile Mockup"),
      pair("发前核验板", "Pre-flight QA"),
      pair("14 屏官宣总览", "14-Slide Overview"),
    ],
    myRole: pair("主页 BIO 改版、首轮 3 篇置顶 14 屏策划与发前核验标准", "Profile refresh, 3 pinned launch posts (14 slides), pre-flight QA board"),
    aiRole: pair("批量排版官宣图文并生成 1× 信息流缩略图与安全区红线叠层", "Structured slide assembly plus 1× feed preview and safe-zone overlay checks"),
    description: pair("把规范落到真实社媒主页：无字极光横幅、纯字标头像与 14 屏官宣图文，每张封面发布前均通过手机信息流缩略图、1:1 方图裁切与防遮挡安全区核验。", "Taking guidelines live on Xiaohongshu with a banner, 3-character avatar, and 14-slide launch suite—every cover gated by mobile feed preview, 1:1 crop, and safe-zone QA."),
    alt: pair("黑桃丝小红书主页视觉升级与首轮官宣发前核验板", "Spade Noir Xiaohongshu profile upgrade and pre-flight QA verification board"),
  },
  {
    cover: "hero",
    kind: "film",
    title: pair("双色波点", "Two-tone dots"),
    label: pair("品牌短片", "Brand film"),
    movie: "film",
    duration: 15,
    myRole: pair("创意指导、脚本与剪辑", "Creative direction, script & edit"),
    aiRole: pair("AI 辅助镜头构思与节奏探索，结合实拍商品素材完成成片", "AI-assisted shot ideation and pacing exploration paired with real SKU clips"),
    description: pair("黑桃丝 15 秒品牌定调短片，在不追加大规模棚拍的前提下确立双色波点的标志性视觉语言。", "Flagship 15-second mood film for Spade Noir establishing the signature two-tone polka-dot look without scheduling a full studio reshoot."),
    alt: pair("双色波点——黑桃丝 15 秒品牌短片画面", "Two-tone dots — 15-second Spade Noir brand film frame"),
  },
  {
    cover: "aurora",
    kind: "film",
    title: pair("极光波点", "Aurora dots"),
    label: pair("产品短片", "Product film"),
    movie: "after",
    duration: 15,
    myRole: pair("创意指导、审稿定调与 V2 改稿", "Creative direction, review & V2 revision"),
    aiRole: pair("依据沉淀审稿规则完成 V1→V2 脚本改稿与画面节奏优化", "Rule-guided script revision and shot pacing iteration from V1 to V2"),
    description: pair("《极光波点》正式修订版短片，将泛化「通勤」开篇改为「远看柔光、近看波点」的景别递进表达（聚会约会场景）。", "The shipped V2 cut of Aurora Dots, replacing a generic commute premise with “soft shimmer from afar, crisp polka dots up close” (party/date occasion)."),
    alt: pair("极光波点——V2 修订版产品短片画面", "Aurora dots — revised V2 product film showing sheer shimmer and crisp dots"),
  },
  {
    cover: "camellia",
    kind: "film",
    title: pair("山茶花", "Camellia"),
    label: pair("双色混剪", "Product edit"),
    movie: "blue",
    duration: 15,
    myRole: pair("创意策划、节奏设计与混剪", "Concept, pacing & remix edit"),
    aiRole: pair("基于存量素材库，用 AI 辅助开篇结构与双色调转场节奏设计", "AI-assisted hook structuring and dual-palette transition pacing over archived footage"),
    description: pair("基于历史存量素材重构的 15 秒双色混剪短片，验证单一产品如何低成本延展为高频社交内容变体。", "15-second dual-colorway remix built from archived clips—proving one product story can multiply into high-frequency social variants."),
    alt: pair("山茶花——15 秒双色混剪产品短片画面", "Camellia — 15-second dual-colorway product remix film frame"),
  },
];

export const fdeSpaceSection = {
  eyebrow: pair("07 · toB 品牌视觉设计", "07 · toB Brand Visual Design"),
  title: pair(
    "FDE Space：把握toB品牌要点，在商业和技术之间寻找平衡",
    "FDE Space: Mastering B2B brand clarity — balancing business rigor and technical craft",
  ),
  subtitle: pair(
    "面向前沿 AI 驻场实践社区（Forward Deployed Engineer），拒绝廉价科幻渐变与晦涩术语堆砌。点击下方卡片，拆解这套视觉系统如何在可信度、可读性与协作温度之间拿捏分寸。",
    "For a frontier AI practitioner community, we skipped cliché neon gradients and dense jargon. Click any card below to inspect how the visual system balances B2B trust, clarity, and human warmth.",
  ),
  stageLabel: pair("toB 品牌系统 · 视觉规范 v1.0", "B2B brand system · Spec v1.0"),
  palette: [
    { name: pair("夜蓝", "Midnight"), hex: "#000330" },
    { name: pair("协作蓝", "Collab Blue"), hex: "#124FE8" },
    { name: pair("共创绿", "Co-op Green"), hex: "#007759" },
    { name: pair("执行橙", "Action Orange"), hex: "#A94815" },
    { name: pair("归档紫", "Archive Purple"), hex: "#6446B3" },
  ],
  ruleLabel: pair("设计规则", "Design rule"),
  expandLabel: pair("放大查看原图", "Expand visual"),
  cards: [
    {
      id: "logo",
      code: "01",
      tag: pair("标志与色板", "Identity"),
      title: pair("品牌标识与语义色系", "Logo mark & role-coded palette"),
      brief: pair("以清晰几何图形与高对比夜蓝确立专业信任。", "Geometric mark & high-contrast midnight navy for immediate trust."),
      detail: pair(
        "放弃发光大脑与浮夸 3D 球体，用克制的几何结构承载「交接与共创」。五色体系不按装饰分配，而是严格绑定到项目协作角色——让技术背景与业务负责人一眼读懂分工。",
        "Rejects glowing-brain clichés for a disciplined geometric mark. Each of the five colors maps to a concrete collaboration role so technical and business readers share one visual shorthand.",
      ),
      designRule: pair("颜色即语义：夜蓝定调、协作蓝指代决策确认、共创绿代表汇总与同行、执行橙提示冲突与动作、归档紫标示沉淀。", "Color equals role semantics—not decoration."),
      file: "fde-logo.jpg",
      alt: pair("FDE Space 品牌标识视觉图", "FDE Space brand logo visual"),
    },
    {
      id: "directions",
      code: "02",
      tag: pair("方案比选", "Directions"),
      title: pair("三套视觉方向同题比选", "Three visual directions on one brief"),
      brief: pair("用同一张「周报确认延期」场景横向比较 A/B/C。", "Stress-tests A / B / C concepts on the exact same weekly-report brief."),
      detail: pair(
        "不拿抽象 Moodboard 空聊偏好，而是把「三个项目，一张周报，谁来确认延期？」同时放进 A 交接点、B 现场批注、C 同桌三套提案，同步对比公众号封面与线下 Meetup 海报。",
        "Instead of abstract moodboards, all three concepts—Handoff, Field Note, and Shared Table—render the identical real-world escalation prompt across editorial covers and meetup posters.",
      ),
      designRule: pair("同题测试是把审美拉回商业效率最快的方法：让团队看清哪套方案最先让人读懂「下一步谁接手」。", "Same-brief comparisons reveal which direction clarifies ownership fastest."),
      file: "fde-directions.jpg",
      alt: pair("FDE Space A交接点 B现场批注 C同桌三套视觉方向对比", "FDE Space visual direction comparison board across A, B, and C"),
    },
    {
      id: "cover-review",
      code: "03",
      tag: pair("内容模板", "Editorial"),
      title: pair("业务复盘封面双裁切规范", "Business review cover dual-crop"),
      brief: pair("验证公众号头条主图与转发方图在缩略态下的可读性。", "Verifies headline clarity across both banner and square share crops."),
      detail: pair(
        "toB 内容高频发生在微信群转发与信息流扫读。每张封面出厂前同时检验宽幅头条与方图裁切，确保主标题、栏目标签与核心结论不被截断。",
        "B2B articles travel through group chats and narrow mobile feeds. Every cover clears both wide-header and square-share crop verification before release.",
      ),
      designRule: pair("核心论点永远锁定在安全中区，视觉装饰退居边缘。", "Keep the core thesis inside the shared safe zone across crops."),
      file: "fde-cover-review.jpg",
      alt: pair("FDE Space 业务复盘栏目封面双裁切样图", "FDE Space business review dual-crop cover specimen"),
    },
    {
      id: "cover-field",
      code: "04",
      tag: pair("栏目识别", "Series"),
      title: pair("驻场手记封面双裁切规范", "Field notes cover dual-crop"),
      brief: pair("把一线交付经验沉淀为稳定、易识别的系列视觉资产。", "Turns frontline delivery logs into a recognizable recurring series."),
      detail: pair(
        "用统一的留白骨架与栏目眉题区分「业务复盘」和「驻场手记」，让长期订阅者无需读完标题就能判断内容体裁与实操浓度。",
        "Consistent typography and eyebrow labels separate Business Reviews from Field Notes—helping repeat readers identify practical depth at a glance.",
      ),
      designRule: pair("系列感来自稳定的版式网格与栏目标记，而非每期换一套炫技插画。", "Series recall comes from disciplined grids, not bespoke gimmicks."),
      file: "fde-cover-field.jpg",
      alt: pair("FDE Space 驻场手记栏目封面双裁切样图", "FDE Space field notes dual-crop cover specimen"),
    },
    {
      id: "workflow",
      code: "05",
      tag: pair("信息图形", "Diagram"),
      title: pair("人机交接流程图", "Human-agent handoff diagram"),
      brief: pair("四步色块一眼看清「延期确认，谁接哪一步」。", "Four color-coded steps clarifying who owns each decision."),
      detail: pair(
        "把复杂的 Agent 协作架构翻译成业务方 5 秒能看懂的四格交接：01 项目助理汇总 → 02 执行 Agent 查冲突 → 03 负责人确认 → 04 管家归档，并单独标出冲突保留原则。",
        "Translates multi-agent workflows into a 5-second diagram: Assistant aggregates → Agent flags date conflicts → Owner confirms → Steward archives, plus an explicit fallback rule.",
      ),
      designRule: pair("好 B2B 信息图不做代码拓扑炫技，只回答一个问题：卡住时谁担责。", "Great B2B diagrams answer one question: who owns the next step when things stall."),
      file: "fde-workflow.jpg",
      alt: pair("FDE Space 四步人机交接流程图", "FDE Space four-step human-agent handoff workflow diagram"),
    },
    {
      id: "launch-kit",
      code: "06",
      tag: pair("线下与社媒", "Launch kit"),
      title: pair("线下共创海报与社媒首发包", "Meetup poster & social launch kit"),
      brief: pair("一套品牌资产同步延展至活动现场与小红书六图。", "Extends one brand grammar across offline meetups and 6-card social kits."),
      detail: pair(
        "既能在「带上你的周报，一起拆一次交接」线下沙龙海报中保持克制高级的网格张力，也能快速展开成小红书六图科普卡片，支撑社区冷启动传播。",
        "Carries cleanly from offline workshop posters to a 6-card Xiaohongshu carousel—giving a new B2B community cohesive launch assets from day one.",
      ),
      designRule: pair("所有对外物料共享同一套字号阶梯、角色圆角与语义配色，换渠道不换气质。", "One typographic scale and role-color language across offline and social channels."),
      file: "fde-meetup.jpg",
      primaryLabel: pair("线下共创海报", "Meetup poster"),
      alt: pair("FDE Space 线下共创活动海报", "FDE Space offline meetup poster"),
      secondaryFile: "fde-xhs-kit.jpg",
      secondaryLabel: pair("小红书六图预览", "6-card social kit"),
      secondaryAlt: pair("FDE Space 小红书六图首发预览", "FDE Space Xiaohongshu 6-card launch preview"),
    },
  ] as FdeDetailCard[],
};

export const healthcareSection = {
  eyebrow: pair("08 · 向品牌客户交付的医疗健康 Agent", "08 · Client-Delivered Healthcare Agent"),
  title: pair(
    "迹测Lunawell：健康管理对话Agent，省掉了一整个咨询师团队",
    "Lunawell: A conversational health agent replacing an entire intake-consultant team",
  ),
  stageLabel: pair("已上线 · 健康 Agent", "Live · Health agent"),
  summary: pair(
    "从 150 人市场调研切入，推动品牌策略与小程序落地；提出并主导基于 DeepSeek 与 RAG 的健康管理对话 Agent，打通全天候追问补齐、权威知识检索、档案沉淀与咨询师人机协同。",
    "Started from 150 market-research respondents to drive brand strategy and Mini Program launch. Proposed and led the DeepSeek + RAG conversational health agent—connecting 24/7 structured intake, vetted knowledge retrieval, profile logging, and consultant human-in-the-loop review.",
  ),
  disclaimer: pair(
    "虚构对话示意 · 以下对话与档案字段均为虚构示意，不展示、不写入任何真实用户健康数据。",
    "Fictional walkthrough — illustrative dialogue and sample fields; no real user health records are displayed or stored.",
  ),
  image: "luna.jpg",
  steps: [
    {
      step: 1,
      short: pair("追问", "Clarify"),
      role: pair("Agent · 归纳信息", "Agent · Context gathering"),
      speaker: "user",
      userPrompt: pair(
        "「最近总在凌晨三点醒，下午很没精神，有没有见效快的营养补充建议？」",
        "“I keep waking up around 3 a.m. lately and feel drained all afternoon. Any quick supplement fix?”",
      ),
      message: pair(
        "「在给建议前，先帮我补齐三个背景：这种情况持续多久了？平时最晚几点会喝咖啡或吃晚饭？目前有没有在服用的药物或补剂？」",
        "“Before recommending anything, let me check three quick basics: how long has this lasted, when do you usually have your last caffeine or meal, and are you taking any medication?”",
      ),
      systemNote: pair("不急于直接推荐产品，先追问补齐关键基线背景。", "Refuses premature supplement advice; gathers missing baseline factors first."),
      responsibility: pair("AI 收集与结构化", "AI Agent"),
    },
    {
      step: 2,
      short: pair("检索", "Retrieve"),
      role: pair("Agent · 提供依据", "Agent · Grounded evidence"),
      speaker: "agent",
      userPrompt: pair(
        "「持续三周左右；下午四点会喝冰拿铁，晚上九点半吃晚饭，目前没在吃药。」",
        "“About 3 weeks; iced latte around 4 p.m.; dinner around 9:30 p.m.; no current medication.”",
      ),
      message: pair(
        "命中 2 张已审核知识卡：《晚间咖啡因代谢窗口》与《晚进食与夜间觉醒节律》；同时标记待核实项：排查持续高压或非生活习惯导致的疲劳。",
        "Matched 2 vetted cards: [Late Caffeine Clearance Window] and [Meal Timing & Night Waking]. Flagged open check: rule out persistent stress or non-lifestyle fatigue factors.",
      ),
      systemNote: pair("回答严格基于审核知识库提供依据，避免开放式臆测。", "Anchors suggestions to reviewed cards instead of open-ended generation."),
      responsibility: pair("RAG 知识库检索", "AI Agent"),
    },
    {
      step: 3,
      short: pair("建档", "Profile"),
      role: pair("Agent · 整理记录", "Agent · Structured logging"),
      speaker: "agent",
      message: pair(
        "把零散对话整理为结构化示例标签，方便后续持续跟进（不展示任何真实隐私字段）。",
        "Converts free-form chat into structured non-sensitive tracking fields ready for longitudinal review.",
      ),
      fields: [
        {
          key: pair("睡眠节律", "Sleep rhythm"),
          value: pair("未记录 → 凌晨 3:00 觉醒（持续 3 周）", "Unlogged → ~3:00 a.m. waking (3 wks)"),
        },
        {
          key: pair("关联诱因", "Lifestyle triggers"),
          value: pair("无 → 16:00 咖啡因 · 21:30 晚餐", "None → 4:00 p.m. caffeine · 9:30 p.m. dinner"),
        },
        {
          key: pair("复盘节点", "Follow-up"),
          value: pair("已排期 7 日后节律跟进", "7-day rhythm check scheduled"),
        },
      ],
      systemNote: pair("沉淀结构化档案，避免用户下次咨询或转人工时重复描述背景。", "Eliminates repetitive intake questions when returning or escalating."),
      responsibility: pair("结构化建档", "AI Agent"),
    },
    {
      step: 4,
      short: pair("复核", "Handoff"),
      role: pair("健康咨询师 · 人工接手", "Human consultant · Review boundary"),
      speaker: "human",
      message: pair(
        "已附 3 行结构化摘要移交健康咨询师（3 周夜间觉醒 + 咖啡因/进食诱因）。由人工复核：判断调整作息是否足够，或是否需建议用户进行进一步线下检查。",
        "Transferred with a 3-line summary (3-week sleep fragmentation + caffeine/dinner timing). Human consultant reviews whether lifestyle adjustments suffice or clinical screening should be advised.",
      ),
      systemNote: pair("明确人机边界：AI 负责前置收集与检索整理，个体化判断与风险把关交由人工咨询师负责。", "Clear boundary: AI clarifies and organizes; trained humans own judgment-heavy care decisions."),
      responsibility: pair("人工接手", "Human review"),
    },
  ] as HandoffStep[],
  redskill: {
    title: pair("让创意传播起飞 · 小红书 Skill Top50（REDSkill）", "Making creative work spread · Xiaohongshu Skill Top 50"),
    stageLabel: pair("历史快照", "Historical snapshot"),
    captureNote: pair("统计日期待补", "Snapshot date pending verification"),
    rankText: pair("第 45 名", "#45"),
    usersText: pair("740 人使用", "740 users"),
    callsText: pair("992 次调用", "992 calls"),
    image: "rank.jpg",
    summary: pair(
      "使用 Codex 独立开发上线的消费级小红书 Skill，打通从社交平台洞察到真实用户自发试用与传播的最小工程闭环。",
      "Built and shipped solo with Codex to test the shortest path from a social-platform insight to an interactive skill people actually try and share.",
    ),
    testDisclaimer: pair(
      "测试用例与演示对话均为虚构示例；数据仅代表历史榜单截图的单一时点记录，非实时排名。",
      "Test cases and sample evaluations are fictional; figures reflect a single historical ranking screenshot rather than live telemetry.",
    ),
    openButton: pair("查看榜单截图", "View ranking screenshot"),
  },
};

export const methodTracks = {
  eyebrow: pair("09 · 工作方式与判断原则", "09 · Method & Playbook"),
  title: pair("双轨并行，同一闭环", "Two tracks, one loop"),
  subtitle: pair(
    "只谈策略不进系统，经验无法复用；只搭系统不看市场，效率只会放大偏差。",
    "Strategy without engineering never scales; engineering without market judgment only scales the wrong guess.",
  ),
  marketTitle: pair("在市场一线", "In the market"),
  marketCaption: pair("贴近买单阻力、表达钩子与真实反馈", "Where friction, hooks, and cultural nuance live"),
  systemTitle: pair("在系统与代码里", "In the system"),
  systemCaption: pair("把判断力写成结构化规则、锚点与工作流", "Where taste becomes specs, anchors, and repeatable loops"),
  playbookHeading: pair("四条判断原则", "Four judgment principles"),
  playbookSubtitle: pair(
    "没有放之四海而皆准的方法论。展开任一原则，查看我的核心判断、落地做法与失效边界。",
    "Every rule has an operating boundary. Expand any principle to inspect how it works—and where it breaks.",
  ),
  market: [
    {
      code: "A1",
      title: pair("从真实买单阻力切入", "Start from real buyer friction"),
      detail: pair("写提示词或投放方案前，先做用户访谈、拆评论区与转化断点，确认真问题所在。", "Run structured interviews, read comment sections, and pinpoint conversion drop-offs before writing a prompt or campaign brief."),
    },
    {
      code: "A2",
      title: pair("锁定前三秒视觉与话术反差", "Lock the three-second contrast"),
      detail: pair("找到让目标受众停下来的具体反差——质感、实证或场景冲突，而不是空泛口号。", "Identify the concrete visual or verbal tension—texture, proof, or occasion—that makes the right viewer stop scrolling."),
    },
    {
      code: "A3",
      title: pair("校准跨文化与渠道语境", "Calibrate for local nuance"),
      detail: pair("按中、英、日不同市场的着装礼仪与平台语境重写表达，绝不做机械直译。", "Adapt tone, etiquette, and platform grammar across Chinese, English, and Japanese markets instead of translating copy word for word."),
    },
    {
      code: "A4",
      title: pair("用可复利的结果验真", "Judge by compounding outcomes"),
      detail: pair("以持续增长的粉丝、转化或复购留存检验系统好坏，而不是只看 Demo 酷不酷。", "Evaluate every creative or product bet by sustained followers, conversion, or repeat usage—not by how clever a prototype looks."),
    },
  ] as TrackItem[],
  system: [
    {
      code: "B1",
      title: pair("把审美写成结构化规则", "Encode taste into structured specs"),
      detail: pair("把商品事实、调性边界与禁用套话沉淀成事实表与审稿条件，减少临场发挥波动。", "Translate product truth, tone boundaries, and banned clichés into fact sheets and QA constraints rather than relying on ad-hoc inspiration."),
    },
    {
      code: "B2",
      title: pair("先锁定锚点，再放大变量", "Anchor facts before varying hooks"),
      detail: pair("严格区分不可漂移的事实锚点与可测试的创意变量，保证每次对比都有清晰归因。", "Separate invariants (SKU color, garment shape, vetted RAG knowledge) from variables (opening angles, lighting, aspect ratios)."),
    },
    {
      code: "B3",
      title: pair("为人机交接画出清晰边界", "Make human handoffs explicit"),
      detail: pair("明确界定 AI 负责追问、起草与检索的范围，以及必须移交人工把关的责任节点。", "Define where AI clarifies, drafts, or retrieves—and exactly where a human reviewer or consultant takes ownership."),
    },
    {
      code: "B4",
      title: pair("把每次改稿回写成系统能力", "Write every edit back into the loop"),
      detail: pair("不把同一个错误手工修两遍，每一次人工否决都沉淀为下一轮生成的前置校验。", "Never fix the same failure twice manually; turn every rejected cut or mismatch into a pre-flight rule for the next batch."),
    },
  ] as TrackItem[],
};

export const playbookPrinciples: PrincipleItem[] = [
  {
    id: "facts-before-fluency",
    number: "01",
    title: pair("事实先于流畅", "Facts precede fluency"),
    belief: pair("没有事实底座的流畅生成，只是在用更高速度制造精致的胡说。", "Polished AI output without verified product or domain facts is just faster hallucination."),
    practice: pair("在生成前强制接入结构化商品事实表（黑桃丝）或已审核 RAG 知识库（迹测），把事实校验前置到输入层。", "Require a structured SKU fact sheet (Spade Noir) or vetted RAG knowledge base (Lunawell) as the mandatory input layer before generation."),
    breaks: pair("在全新品类 0→1 概念探索期容易过度束缚——当产品定义尚未成型时，先由人做开放式发散比过早锁字段更有效。", "Breaks in early 0→1 category exploration when product specs don't exist yet—there, loose human ideation outperforms premature schemas."),
  },
  {
    id: "one-variable",
    number: "02",
    title: pair("每次只动一个变量", "Change one variable at a time"),
    belief: pair("如果构图、单品和切入点同时随机重来，爆了不知道为什么赢，差了也找不到哪里错。", "If framing, garment truth, and narrative angle all shift at once, neither a hit nor a miss teaches you anything."),
    practice: pair("在《极光果冻纯色》三视角中锁定同一棕裙参考帧只换开篇切入点，或在《极光波点》中仅对照调整主钩子，再批量放量。", "Freeze the reference frame across Shade / Styling / Mood storyboards, or isolate a single narrative pivot (V1 Commute → V2 Soft-glow dots) before scaling."),
    breaks: pair("当底层目标人群或核心卖点假设本身就错了时会失效——单变量微调救不回错误前提，此时必须推倒重来。", "Breaks when the core audience or value proposition is fundamentally wrong—micro tweaks cannot rescue a broken premise."),
  },
  {
    id: "human-handoff",
    number: "03",
    title: pair("人机交接是核心设计，不是兜底妥协", "Human handoff is a feature, not a fallback"),
    belief: pair("全自动在方案里很动听，但在高信任门槛领域，让人清楚看到「哪里由人把关」才是产品能被信任的关键。", "Full automation sells well in a slide deck, but high-trust domains earn adoption by making human accountability explicit."),
    practice: pair("在迹测中，Agent 承担追问、检索与建档，涉及个体化风险与判断时生成 3 行结构化摘要，明确移交健康咨询师复核。", "In Lunawell, the agent handles intake, RAG retrieval, and structured profiling—then hands a clean 3-line summary to a human consultant for judgment calls."),
    breaks: pair("当后端人工承接过慢或缺乏专人值守时会反噬体验——无人回应的转人工，比一开始就诚实告知边界更伤信任。", "Breaks if human response queues are unstaffed or too slow—a dead-end escalation erodes trust faster than an honest scope limit."),
  },
  {
    id: "smallest-usable-loop",
    number: "04",
    title: pair("先交付能跑通的最小闭环", "Ship the smallest usable loop first"),
    belief: pair("一个交到 8 位同事或 740 位真实用户手里的粗糙工具，一周带回的真实反馈胜过一季度的纸上架构图。", "A working tool in the hands of 8 teammates or 740 real users teaches more in one week than an architecture deck teaches in a quarter."),
    practice: pair("用 Codex 快速交付 REDSkill 验证互动闭环，以 8 人内部试点打磨 Workspace，并在对外呈现时如实标明「已上线 / 内部试点 / 概念原型」。", "Ship fast with Codex (REDSkill), test Workspace in an 8-person internal pilot, and label every build honestly—Live, Internal pilot, or Concept prototype."),
    breaks: pair("在强合规、高品牌风险或不可逆的海外市场发布中不适用——例如出海投放前必须先做场景与礼仪预检，不能把线上事故当测试。", "Breaks in compliance-heavy or irreversible public launches—such as entering a new overseas market, where pre-flight cultural QA must precede release."),
  },
];

export const offers = [
  {
    id: "advisory",
    title: pair("策略与系统顾问", "Advisory"),
    summary: pair(
      "面向希望把零散 AI 尝试升级为可复用创意生产、GTM 或出海本地化工作流的创始人与营销负责人。",
      "For founders and marketing leaders turning ad-hoc AI experiments into repeatable creative, GTM, or localization workflows.",
    ),
    scope: pair("流程诊断 · 审稿规则设计 · 跨市场 GTM", "Workflow audit · Review rules · Cross-market GTM"),
  },
  {
    id: "projects",
    title: pair("系统共建项目", "Projects"),
    summary: pair(
      "从用户洞察到可用系统端到端落地：AI 创意工作台、RAG 对话 Agent 与跨媒介首发包。",
      "Hands-on delivery from user insight to working system—AI creative benches, RAG service agents, and cross-channel launch kits.",
    ),
    scope: pair("0→1 落地 · 创意引擎 · Agent 与小程序", "0→1 build · Creative Engine · Agent & Mini Program"),
  },
  {
    id: "talks",
    title: pair("分享与工作坊", "Talks"),
    summary: pair(
      "聚焦 Marketing Engineering 实战、AI 内容质量闭环与人机协同产品设计的主题分享与团队内训。",
      "Practical keynotes and hands-on workshops on Marketing Engineering, AI content QA loops, and human-in-the-loop product design.",
    ),
    scope: pair("主题分享 · 实战工作坊 · 中英双语", "Keynotes · Team workshops · EN / ZH"),
  },
];

export const ui = {
  intro: pair("首页", "Overview"),
  team: pair("营销工程协作闭环", "Marketing engineering loop"),
  home: pair("回到首页", "Home"),
  contact: pair("联系", "Contact"),
  toggle: pair("Switch to English", "Switch language to Chinese"),
  explore: pair("精选作品", "Selected Work"),
  work: pair("精选作品", "Selected Work"),
  about: pair("跨越平台商业化、消费品牌与 AI 工程实践。", "Platform scale, brand craft, and hands-on AI systems."),
  collaborate: pair("聊聊能真正跑起来的系统与增长。", "Let’s build a system that actually ships."),
  collaborateSub: pair(
    "开放精选顾问、AI 营销系统共建及中英双语团队工作坊邀约。",
    "Open to select advisory, hands-on AI marketing builds, and bilingual team workshops.",
  ),
  style: pair("样式", "Style"),
  dark: pair("深色", "Dark"),
  light: pair("浅色", "Light"),
  write: pair("写给 Viola", "Write to Viola"),
  copyEmail: pair("复制邮箱", "Copy email"),
  copiedEmail: pair("已复制", "Copied"),
  sender: pair("你的称呼", "Your name"),
  contactInfo: pair("联系邮箱", "Email"),
  emailOrPhone: pair("name@company.com", "you@company.com"),
  message: pair("想聊的项目或问题", "What are you building?"),
  placeholder: pair(
    "简单写下背景、目标或时间预期，两三句话即可。",
    "Share your context, goals, or timeline — two or three sentences is plenty.",
  ),
  send: pair("生成邮件草稿", "Draft email"),
  subject: pair("[黄蕙 Viola Huang · Marketing Engineer]", "[Viola Huang · Marketing Engineer]"),
  mail: pair(
    "将调用默认邮件客户端生成预填草稿，无第三方表单追踪与数据留存。",
    "Opens your default mail app with a pre-filled draft — no tracking scripts or third-party form storage.",
  ),
  top: pair("回到顶部", "Back to top"),
  close: pair("关闭", "Close"),
  prev: pair("上一步", "Previous"),
  next: pair("下一步", "Next step"),
  restart: pair("重新查看", "Restart"),
  loading: pair("加载中…", "Loading…"),
  retry: pair("重试加载", "Retry video"),
  playVideo: pair("手动播放", "Play video"),
  pauseVideo: pair("暂停视频", "Pause video"),
  enlarge: pair("放大查看", "Expand video"),
  myRole: pair("本人角色", "Role"),
  aiRole: pair("AI 参与环节", "AI involvement"),
  context: pair("项目背景", "Context"),
  kept: pair("保持不变的参考", "Locked reference"),
  changed: pair("改变的切入点", "Changed angle"),
  viewerQuestion: pair("回应的观众疑问", "Viewer question"),
  hook: pair("开场提问 / 文案", "Opening line"),
  reviewCall: pair("审稿判断", "Review judgment"),
  ruleSaved: pair("沉淀审稿规则", "Rule written back"),
  colophon: pair(
    "以工程思维构建——双语可读、双主题适配、动效可随时暂停。",
    "Built as a system — bilingual, theme-aware, motion-optional.",
  ),
  copyright: pair("© 2026 黄蕙 Viola Huang", "© 2026 Viola Huang"),
};

export const studio = {
  replay: pair("重播编排", "Replay"),
  pause: pair("暂停", "Pause"),
  play: pair("继续", "Resume"),
  first: { start: "I", verb: "create", with: "with", keyword: "AI" },
  second: { start: "I", verb: "design", middle: "how AI", end: "creates." },
  third: {
    start: "I",
    verb: "help",
    middle: "people use",
    end: "what we",
    draft: "make",
    final: "build",
  },
  films: ["/films/knot", "/films/leaves"],
};
