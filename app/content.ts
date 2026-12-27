export type Lang = "zh" | "en";
export type Copy = Record<Lang, string>;
const pair = (zh: string, en: string): Copy => ({ zh, en });

// Keep unpublished details here. A TODO never becomes a live address or URL.
export const pending = "TODO";
export const profile = {
  name: "Viola Huang",
  chineseName: "黄蕙",
  location: pair("上海", "Shanghai"),
  email: pending as string,
  social: { name: "GitHub", href: "https://github.com/viola1230" },
  response: pair(pending, pending),
  services: pair("AI 交付与品牌项目", "AI delivery & branding"),
  availability: pair("档期面议", "Dates on request"),
  workMode: pair("上海 / 远程", "Shanghai / Remote"),
  pastEmployer: pending as string,
  portrait: pending as string,
  status: pair("开放合作", "Open for collaborations"),
  role: pair("AI / FDE · 产品与营销", "AI / FDE · Product & Marketing"),
  languages: pair("中文 · 英语 · 日语", "Chinese · English · Japanese"),
  bio: [
    pair(
      "我叫黄蕙，常驻上海，使用中文、英语和日语工作。过去在互联网大厂做产品经理，我常常需要把同一个问题讲给三种人听。用户在意能否解决眼前的麻烦，业务关心投入是否值得，工程团队需要清楚的边界。",
      "I’m Viola Huang, based in Shanghai. I work in Chinese, English and Japanese. As a product manager at a large tech company, I had to explain the same problem to three audiences. Users wanted a practical fix, business teams needed to justify the cost, and engineers needed clear boundaries.",
    ),
    pair(
      "现在，我转向 AI 与前线部署工程（FDE），把这份判断带到客户现场。我自己搭建工作流，和使用它的人一起测试，也做营销内容与品牌项目。能否交给团队独立使用，是我判断项目是否完成的标准。",
      "I’m moving into AI and forward deployed engineering (FDE). I build workflows alongside the people who will use them, and I also work on marketing content and brand projects. For me, a project is ready when the team can run it on its own.",
    ),
  ],
};

export const hero = {
  name: "VIOLA",
  tagline: pair(
    "把产品与营销判断，\n做成能落地的 AI 交付。",
    "I bring product and marketing judgment to applied AI.",
  ),
  hint: pair("滑过肖像，长按打散网点", "Move over the portrait. Hold to scatter."),
  still: pair("动画已暂停", "Motion paused"),
  play: pair("播放动画", "Play animation"),
  pause: pair("暂停动画", "Pause animation"),
  intro: pair(
    "从大厂产品经理到 AI / FDE。过去，我在用户、业务与工程之间定义问题。现在，我亲手搭建 AI 工作流，对交付结果负责。",
    "From big tech PM to AI / FDE. I used to translate user needs into product decisions. Now I build AI workflows and own the outcome.",
  ),
};

export const metrics = [
  { label: pair("已交付项目", "Projects delivered"), value: pending },
  { label: pair("工作流每月节省工时", "Hours saved per month"), value: pending },
  { label: pair("团队持续使用率", "Team retention rate"), value: pending },
];

export const cases = [
  {
    concept: true,
    title: pair("从访谈到产品决策", "From interviews to decisions"),
    category: pair("AI 工作流", "AI workflows"),
    clientType: pair(pending, pending),
    year: pending,
    source: pending,
    image: "/images/flow.webp",
    alt: pair("层叠的透明玻璃板", "Stacked glass sheets in grayscale"),
    problem: pair(
      "访谈记录散落各处，产品团队如何在评审时迅速找到支持某个判断的原话？",
      "When interview notes are scattered, how can a product team quickly find the quotes behind a decision?",
    ),
    role: pair(
      "以 FDE 的角色梳理研究流程，和产品经理一起定义什么样的引用才可信。",
      "As the FDE, map the research process and agree with product managers on what counts as a reliable citation.",
    ),
    delivery: pair(
      "设计一条可追溯的工作流。AI 提取主题、关联原文，研究员核对语境，再决定哪些证据进入评审。",
      "Design a traceable workflow. AI groups themes and links the source material. A researcher checks the context and decides what goes into the review.",
    ),
    metric: pair("证据查找耗时变化", "Change in time to find evidence"),
    result: pair(pending, pending),
  },
  {
    concept: true,
    title: pair("同一个品牌，三种语言", "One voice across three languages"),
    category: pair("品牌与内容", "Brand & content"),
    clientType: pair(pending, pending),
    year: pending,
    source: pending,
    image: "/images/print.webp",
    alt: pair("两本品牌手册的黑白模型", "Two monochrome brand book mockups"),
    problem: pair(
      "同一句产品承诺，翻译后意思准确，读起来却不像同一个品牌。如何让本地编辑保留判断空间？",
      "Accurate translations of a product promise can still sound like different brands. How can local editors keep room for judgment?",
    ),
    role: pair(
      "从产品定位出发，划分必须一致的事实和可以因市场而异的表达。",
      "Start with positioning. Separate facts that must stay consistent from language that can vary by market.",
    ),
    delivery: pair(
      "设计中英日语气指南、示例库与审稿流程。AI 标出术语偏差，编辑决定语气和文化取舍。",
      "Draft a Chinese, English and Japanese voice guide, examples and a review process. AI flags inconsistent terms. Editors make the cultural and tonal calls.",
    ),
    metric: pair("单篇平均修改轮次变化", "Change in review rounds per piece"),
    result: pair(pending, pending),
  },
];

export const principles = [
  [
    pair("从现场的一次操作开始", "Watch the work happen"),
    pair(
      "请使用者带我走一遍真实任务。哪一步在等人，哪一步在重复录入，哪一步最怕出错？先找出值得改变的环节。",
      "I ask someone to walk me through a real task. Where do they wait, repeat an entry or worry about a mistake? That tells us what is worth changing.",
    ),
  ],
  [
    pair("先约定怎样算做好", "Agree on what good looks like"),
    pair(
      "选一组典型样本，也保留容易犯错的例外。和团队一起记录当前做法的时间与质量，用同一组样本验收。",
      "I collect typical examples and tricky exceptions. We record time and quality for the current process and use those same examples to test the new one.",
    ),
  ],
  [
    pair("把决定权留给人", "Keep people in charge"),
    pair(
      "让 AI 做提取、归类、比对和初稿。遇到证据不足、涉及客户承诺或需要对外发布时，流程停下，交给明确的负责人确认。",
      "AI can extract, classify, compare and draft. When evidence is thin, a client commitment is involved or something is going public, the workflow stops for a named reviewer.",
    ),
  ],
  [
    pair("交付之后，团队能接手", "Design for handover"),
    pair(
      "把错误记录、人工接管入口和操作说明一起交付。让团队在没有我在场时，也能定位问题、调整流程。",
      "I include error logs, a manual fallback and operating instructions so the team can diagnose problems and adjust the workflow without me.",
    ),
  ],
];

export const experiments = [
  {
    title: pair("访谈信号筛选器", "Interview signals"),
    tag: pair("AI 原型", "AI demo"),
    image: "/images/signal.webp",
    tested: false,
    url: pending as string,
    hypothesis: pair(
      "如果每条摘要都能跳回原话，产品经理能否更快判断一条需求是否值得跟进？",
      "Would linking each summary to the exact quote help a PM decide faster which requests to pursue?",
    ),
  },
  {
    title: pair("一份简报，多种开场", "One brief, many openings"),
    tag: pair("内容实验", "Marketing"),
    image: "/images/letter.webp",
    tested: false,
    url: pending as string,
    hypothesis: pair(
      "保持产品卖点不变，只改写开场场景，能否让更多目标读者继续阅读？",
      "If the product promise stays the same, can changing the opening scene keep more target readers engaged?",
    ),
  },
  {
    title: pair("跨语言的品牌语气", "Voice across languages"),
    tag: pair("品牌研究", "Brand"),
    image: "/images/form.webp",
    tested: false,
    url: pending as string,
    hypothesis: pair(
      "用成对的正反例说明品牌语气，能否减少不同语言编辑之间的审稿分歧？",
      "Could paired examples of what fits and what doesn’t reduce disagreements among editors working in different languages?",
    ),
  },
];

export const capabilities = [
  {
    title: pair("AI / FDE 交付", "AI / FDE delivery"),
    items: [
      pair("现场调研与需求定义", "Field research and problem definition"),
      pair("AI 产品原型与验证", "AI prototyping and validation"),
      pair("工作流设计与自动化", "Workflow design and automation"),
      pair("评估、人工复核与交接", "Evaluation, human review and handover"),
    ],
  },
  {
    title: pair("营销 / 品牌", "Marketing / Brand"),
    items: [
      pair("产品定位与价值表达", "Product positioning and messaging"),
      pair("品牌叙事与语气指南", "Brand narrative and voice guidelines"),
      pair("营销内容策划与制作", "Campaign planning and content production"),
      pair("中英日多语言内容适配", "Content adaptation in Chinese, English and Japanese"),
    ],
  },
];

export const testimonials: {
  quote: Copy;
  name: Copy;
  role: Copy;
  source: Copy;
  url?: string;
}[] = [];

export const navLinks = [
  { id: "work", label: pair("案例", "Work") },
  { id: "method", label: pair("方法", "Method") },
  { id: "about", label: pair("关于", "About") },
];

export const offers = [
  [
    pair("顾问", "Advisory"),
    pair(
      "一起梳理现有流程，判断哪里值得引入 AI，哪里应该维持人工处理。",
      "We review your process and decide where AI is worth trying and where people should stay hands-on.",
    ),
  ],
  [
    pair("项目", "Projects"),
    pair(
      "从具体业务问题出发，共同完成 AI 工作流、产品原型或品牌内容的设计与交付。",
      "We start with a business problem and build an AI workflow, a product prototype or brand content together.",
    ),
  ],
  [
    pair("分享", "Talks"),
    pair(
      "围绕产品判断、AI 实践或多语言内容，为团队准备专题分享与工作坊。",
      "I run talks and workshops on product judgment, applied AI and multilingual content.",
    ),
  ],
];

export const ui = {
  intro: pair("首页", "Overview"),
  team: pair("与 AI 共创", "Creating with AI"),
  home: pair("回到首页", "Home"),
  contact: pair("联系我", "Contact"),
  toggle: pair("切换至英文", "Switch to Chinese"),
  view: pair("查看", "View"),
  explore: pair("查看代表案例", "View selected work"),
  quotes: pair("合作评价", "Testimonials"),
  evidence: pair("交付数据", "Outcomes"),
  work: pair("代表案例", "Selected work"),
  method: pair("我如何工作", "How I work"),
  lab: pair("实验与作品", "Experiments"),
  skills: pair("能力", "Capabilities"),
  about: pair("关于我", "About me"),
  collaborate: pair("一起工作", "Work with me"),
  problem: pair("问题", "Problem"),
  role: pair("我的角色", "My role"),
  delivery: pair("交付物", "Deliverable"),
  outcome: pair("指标", "Metric"),
  target: pair("拟验证指标", "Proposed metric"),
  source: pair("查看依据", "View source"),
  concept: pair("概念案例", "Concept case"),
  proposal: pair("实验设想", "Experiment idea"),
  previous: pair("曾任职于", "Previously at"),
  style: pair("样式", "Style"),
  dark: pair("深色", "Dark"),
  light: pair("浅色", "Light"),
  write: pair("写给 Viola", "Write to Viola"),
  sender: pair("姓名", "Name"),
  contactInfo: pair("联系方式", "Contact details"),
  emailOrPhone: pair("邮箱或电话", "Email or phone"),
  message: pair("项目介绍", "Project brief"),
  placeholder: pair(
    "你想解决什么问题？欢迎写下项目背景和计划。",
    "What problem would you like to solve? Share your context and plans.",
  ),
  send: pair("发送", "Send"),
  subject: pair("合作意向", "Collaboration inquiry"),
  unavailable: pair(
    "收件邮箱尚未设置，暂时无法发送。",
    "Sending is disabled until a recipient email is configured.",
  ),
  response: pair("预计回复时间", "Expected reply"),
  unconfirmed: pair("待确认", "To be confirmed"),
  mail: pair("将在邮件应用中打开草稿，请确认后发送。", "Review and send the draft in your email app."),
  top: pair("回到顶部", "Back to top"),
};

export const studio = {
  replay: pair("重播协作动画", "Replay collaboration"),
  pause: pair("暂停视频", "Pause videos"),
  play: pair("播放视频", "Play videos"),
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
