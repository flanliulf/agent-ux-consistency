# 项目接管评估与迭代方案（Project Review and Roadmap）

> 2026-12-29 初评快照。维护者已同意总体方向，先归档方案并单独修订 README。各项工程改动仍待复评和授权。本文记录初评当时的文件、测试和 Git 状态，不能作为当前版本的验收报告。

**建议保留五层架构和三个专项 Skill。** 优先解决四个问题。全局规范迁移后还有旧指引。验收者可能漏掉整个场景。单图工具在异常输入下可能给出过宽的结论。项目也需要可重复的测试、版本和发布流程。

复评时可先看[当前使用说明](../../README.md)，再用文中的文件位置和反例核实每项建议。初评后若已修改 README、提交或公开仓库，应单独标明这些变化。不要据此把其余任务一并标为完成。

## 一、问题与证据范围（Problem and Evidence）

### 两条质量主线（Quality Goals）

项目来自一次预售订单系统交付。产品需求文档（PRD）、界面与交互设计（UX）、原型和开发任务（Story）之间发生偏差。即使功能测试全部成功，运行页面仍可能偏离确认稿。即使最终画面相似，操作中间也可能闪烁或执行过期动作。

- **产品质量**关注软件在指定条件下的实际表现。按需求和验收条件（AC）检查功能、数据、界面与操作路径。
- **证据质量**关注哪些结论有充分依据。每项结论应能追溯到对象、版本、环境、方法和证据。报告必须同时列出失败项和必要的未测项。

测试结果可以完全真实，验收范围仍然可能有缺口。要同时检查应验清单和实测结果。

### 原始案例复核（Case Evidence）

初评只读抽查原项目，工作区 HEAD 为 `67ad955`。[案例库](../ux-consistency-case-review.md)汇总了 11 类问题和约 100 个有独立对话记录的历史线程。线程统计沿用复盘记录。初评没有重新阅读会话正文、重跑原项目测试或重新验收生产环境。下表的提交和文件属于原项目，公开仓库未收录原始会话、订单和完整工程材料。

| 证据 | 初评核对结果 | 对本项目的影响 |
| --- | --- | --- |
| `e6499e0` 的 `3-4-launch-acceptance.md` 第 3、10、77、84–95 行 | 22 个文件中 277 项测试通过。AC-42 仍失败，整体验收明确未通过 | 单列视觉还原和未验范围。现有依据不足以认定当时伪造测试或宣称整体验收通过 |
| Story 1.4 第五轮评估第 67 行 | 隐私说明弹层差异率为 13.759%，归属相邻 Story 1.3 | 主体、相关弹层、独立返回路径分别取证。不能把 1.4 的结论扩大到整页 |
| PRD 第 391 行、UX 规格第 131 行及 `ExportPanel.vue` 第 11–17 行 | 文档列两种导出范围，实现列三种 | 复核批准变更，追踪未同步的设计、需求和任务。不能只按旧稿判断实现是否越权 |
| 第三轮评估第 32–38、57–75、96 行 | 报告引用 352 项测试和 144 组既有页面核对，仍记录 F11、F12 两项 P1 及 `STOP_LOSS` | 补测跨时刻状态和旧确认的副作用。另列发布决定，保留历史失败 |

[首次报告复核](../ux-consistency-case-review.md)说明当时缺少独立的 UX 对稿结论。后续才发现页头、字号、背景、表单和底栏偏差。主体确认后，详情、目录、海报和封面还需整改。不同时间点取得的证据应分别解释。

### 初评快照（Review Snapshot）

环境为 Darwin arm64、Node.js `v24.14.1`。当时已初始化 `main` 分支，尚无提交、标签、远程配置和暂存文件。30 个文件均未跟踪，共 1,570 行。检查前后内容集合摘要一致。

按 Node.js 默认字符串顺序排列仓库相对路径，排除 `.git/`。依次拼接每个文件的路径、零字节、原始内容和零字节，计算 SHA-256。初评摘要为 `a800537192f174c1e5b41359f113bc8e7715449a425ab06825829c4b4d268f7c`。归档时已从 [Git 提交 `b426078`](https://github.com/flanliulf/agent-ux-consistency/tree/b42607871283c0de390452bf49c90be699618602) 重新计算，30 个文件的集合摘要一致。本仓库的初评行号可在该提交中复核。

## 二、资产、架构与维护边界（Architecture and Ownership）

| 层级 | 权威来源与职责 | 边界 |
| --- | --- | --- |
| 全局行为约束 | [rules/](../../rules/agent-verification-integrity.md) 定义 G01–G12 | 适用于所有报告结论的 Agent。具体截图、命令和技术栈留在 Skill |
| 专项流程 | [skills/](../../skills/) 维护三个入口、参考资料、模板、自动化和反例测试 | 不接管宿主的评审、状态管理或发布授权 |
| 共享契约 | [ux-consistency-contract.md](../../skills/frontend-ux-verification/references/ux-consistency-contract.md) 统一记录、版本关联和 UX 判定 | 随验收包维护。设计、实施读取契约时不启动验收 |
| 项目制品 | 各项目的 PRD、AC、确认稿、Story、运行制品、阈值与授权记录 | 保留在项目侧。案例视口、业务规则和阈值不设为通用默认值 |
| 宿主适配 | [integrations/](../../integrations/README.md) 保存名称映射、分发和调用指引 | 宿主差异留在适配目录，避免手工维护多套通用定义 |

初评时，设计包有 3 个文件，实施包 5 个，验收包 13 个。三个包都有 `SKILL.md`、`references/` 和 `templates/`，验收包另有 `scripts/` 和 `tests/`。根目录 [scripts/](../../scripts/link-skills.mjs) 与 [tests/](../../tests/link-skills.test.mjs) 负责安装维护。`docs/` 解释方法与历史依据，检查步骤和模板由对应 Skill 维护。

保留现有结构。暂不增加第四个 Skill、独立流程引擎或新的顶层契约目录。完整分发时保留三个目录及相对关系。部分安装时说明缺失能力、最低留证要求和不能支持的结论。

## 三、全局规范和单一事实来源（Rules and Traceability）

### 规则覆盖与本机状态（Coverage and Installation）

[G01–G12](../../rules/agent-verification-integrity.md) 已覆盖以下行为。初评未发现必须新增 G13 才能解决的问题。

| 编号 | 保障目标 |
| --- | --- |
| G01–G03 | 限定结论、如实报告执行情况、缺证不得通过 |
| G04–G06 | 分维度判定、限制结论范围、核实证据时效 |
| G07–G08 | 保持验收标准，保留原始失败和完整证据 |
| G09–G10 | 披露影响和限制，区分开发、测试、验收和发布 |
| G11 | 批准例外单列，保留原结论和授权边界 |
| G12 | 发现误报后纠正原结论，追踪受影响的后续决定 |

初评用 `cmp` 核对了 `~/.codex/AGENTS.md` 和 `~/.claude/CLAUDE.md`，两者逐字节一致。两个文件第 44 行均直接引用仓库中的规范。旧入口 `~/.codex/agent-verification-integrity.md` 仍指向同一文件，仅供兼容。两个全局目录的 6 个 Skill 链接均指向本工作区，`node scripts/link-skills.mjs check` 退出码为 0。

这些结果只能证明当时的文件与链接状态。新会话是否实际加载和执行规则仍未验证。[链接工具](../../scripts/link-skills.mjs#L25) 检查入口名称和链接目标，不会替用户改写个人配置。

### 迁移缺口（Migration Gaps）

下表位置均按初评快照记录。复评时请按当前内容核实，尤其是已另行修订的 README。

| 编号 | 初评位置 | 问题与建议 | 优先级 |
| --- | --- | --- | --- |
| R01 | `README.md` 第 17–26 行 | 目录表漏列 `rules/`，补充唯一源定义 | P0 |
| R02 | `README.md` 第 43 行 | 将 G01–G12 归为原环境规则，需明确本仓库维护并单独启用 | P0 |
| R03 | [方法论第 82 行](../ux-consistency-guidelines.md) | 仍将兼容链接列为强制入口，仅介绍 Codex。改用仓库相对链接，说明双端配置 | P0 |
| R04 | [案例第 161 行](../ux-consistency-case-review.md) | 将旧入口称为现行规范，需区分历史位置和当前来源 | P0 |
| R05 | [SpecLite 方案第 67 行](../../integrations/speclite/speclite-ux-skills-proposal.md) | 保留历史核对来源，补当前规范位置 | P1 |
| R06 | [接入约定第 11 行](../../integrations/README.md) | 把通用规则统一归入 `skills/`，需分开说明行为约束和操作流程 | P0 |
| R07 | [共享契约第 3 行](../../skills/frontend-ux-verification/references/ux-consistency-contract.md) | 引用 G01–G12，需说明离开源码目录后从哪里取得适用规范 | P1 |

仓库内文档使用相对链接。全局配置引用本机实际路径。保留旧链接的兼容说明，单独检查规则启用范围。安装器继续只管理技能链接。源码工作区的未提交改动也会影响后续读取，实验时使用独立工作区。

### 重复维护与交接（Single Source of Truth）

全局规范定义 `PASS`、`FAIL`、`NOT_VERIFIED`、`NOT_APPLICABLE` 和通用汇总顺序。契约解释 UX 任务如何应用这些状态。Skill 只保留执行摘要，方法论保留示例。初评未发现四者存在实质性判定冲突，建议用一致性检查防止后续漂移。

[契约第 9–22 行](../../skills/frontend-ux-verification/references/ux-consistency-contract.md) 定义需求映射、设计基准、场景清单、自检、验收和差异记录。契约要求执行批次，但开发模板、验收模板和自动化计划没有统一的 `runId`。目前依靠时间、目录和文字描述区分复验。建议补齐批次和契约版本，让模板、脚本与交接记录可以相互核对。

## 四、三个 Skill 与渐进式加载（Skills and Progressive Disclosure）

三个入口分别为 27、28 和 29 行。职责、通用性和操作顺序较清楚。设计与实施主要依靠人工执行，验收已有局部自动化。三者都需要增强交接检查和防漏测能力。以下为静态评估和有限执行结果。

### 设计一致性（UX Design Consistency）

[设计入口第 12–27 行](../../skills/ux-design-consistency/SKILL.md) 要求从每条 AC 定位界面，再从每个入口反查业务依据。区分候选稿、演示稿和确认稿，核实异常、取消、返回及恢复路径。需求删除后检查残留动作。未经授权不得替用户批准新基准。

- **D01 设计就绪条件。** 在[设计交接单](../../skills/ux-design-consistency/templates/design-handoff.md)逐项检查 AC 与场景的双向映射、关键路径的确认依据、影响操作或布局的演示简化及未决冲突。明确哪些场景可交付实施，哪些需要暂停。沿用四状态。
- **D02 增量影响。** 分别登记新增、修改、删除和保持不变的场景。检查旧入口、其他端、既有数据和后续任务。导出范围从两种变为三种时，须能定位需求、设计、任务和验收记录是否同步。

### 前端实施（Frontend UX Implementation）

[实施入口第 12–28 行](../../skills/frontend-ux-implementation/SKILL.md) 要求冻结确认基准、操作原型、先完成代表性流程，再推广共享组件。对照布局、字体、背景、素材、表单和弹层。保留权限、校验、防重复提交与恢复规则。[运行时状态](../../skills/frontend-ux-implementation/references/runtime-state.md)进一步覆盖旧响应、确认过期、前台闪烁与汇总不同步。

- **I01 核对实施清单。** 对照应实现场景和实际完成项。分别标出未实现、已实现但未验证、共享组件波及的其他入口。
- **I02 限制错误扩散。** 代表性流程包括主体、次级入口及适用的失败恢复。发现明显偏差时，解决并复验后再推广到其他页面。
- **I03 分维度自检。** 扩展[开发自检模板](../../skills/frontend-ux-implementation/templates/implementation-evidence.md)。同一场景可以同时出现功能 `PASS`、视觉 `FAIL`、交互和数据 `PASS`、时序 `NOT_VERIFIED`。保留未测理由，单独移交验收。

### 独立验收（Frontend UX Verification）

[验收入口](../../skills/frontend-ux-verification/SKILL.md)与[逐维检查表](../../skills/frontend-ux-verification/references/verification-checks.md)覆盖 V01–V14。依次检查设计基准、运行版本、结构、几何、字体、颜色与素材、控件、弹层、设备、交互、业务结果、运行时序、图像差异和结论真实性。V12 要求保留中间过程，V14 要求反查报告本身。

以下 V01–V03 是初评建议编号，与检查表中的同名维度分开解读。

| 建议 | 交付要求 |
| --- | --- |
| V01 身份边界 | 开发者执行的检查标为开发自检。其他人只读原报告时标为材料复核。独立验收须重新建立预期、核实制品并实际检查。说明同一模型、新上下文等独立性限制 |
| V02 独立计划 | 先依据 PRD、AC、确认稿列出应验项，再读取开发自检。将漏测、无效证据、矛盾信息和已知反例逐项交接 |
| V03 时序反例 | 为高风险动作提供可重复的虚构样例、操作顺序和证据要求。最终稳定画面不足以判定执行过程 |

### 加载策略与检查范围（Loading and Discovery）

| 任务 | 建议读取的内容 |
| --- | --- |
| 需求或原型评审 | 设计入口、共享契约、相关原型检查表 |
| 静态页面实施 | 实施入口、契约、布局与素材 |
| 表单和多层弹窗 | 加读控件与弹层，按入口分别演练返回 |
| 并发、过期、切回前台 | 加读运行时状态 |
| 独立验收 | 验收入口、契约、V01–V14，按场景说明适用性 |
| 自动化视觉抽查 | 加读自动化说明，再执行相应脚本 |
| 仅审查报告 | 核对材料来源、证据边界与汇总过程，标为材料复核 |

初评核对了三个入口的 `name` 与目录名、非空 `description`，以及 19 个 Markdown 文件的 47 处相对链接。两端安装目录各有 25 处 Markdown 相对链接，均可解析。链接可达不能证明指引仍正确。自然语言触发、按条件加载、部分安装降级和真实跨 Agent 交接尚待测试。

## 五、视觉工具与反例（Visual Automation and Counterexamples）

### 已实现的流程（Pipeline）

[取证](../../skills/frontend-ux-verification/scripts/capture-screenshots.mjs)读取 `plan.json`，分别采集基准和实现，调用[布局测量](../../skills/frontend-ux-verification/scripts/extract-layout-metrics.mjs)。[比较命令](../../skills/frontend-ux-verification/scripts/compare-screenshots.mjs)通过[比较引擎](../../skills/frontend-ux-verification/scripts/visual-comparison.mjs)生成 `comparison.json` 与 `diff.png`。[复算](../../skills/frontend-ux-verification/scripts/validate-evidence.mjs)和[生成报告](../../skills/frontend-ux-verification/scripts/generate-report.mjs)都重新比较留存的图像和读数。[公共模块](../../skills/frontend-ux-verification/scripts/support.mjs)负责计划、摘要、输出目录和错误处理。

工具要求显式阈值，记录截图及取证摘要。比较两侧原始尺寸，不拉伸、不遮罩。取证要求新目录，避免直接覆盖失败记录。`scope=visual-subset` 只覆盖一个场景、一个视口和选定元素。`consistent: true` 表示复算与存档一致，确认的结果仍可能是 `FAIL`。

### 初评执行情况（Checks Performed）

| 检查 | 初评结果 | 能证明什么 |
| --- | --- | --- |
| 10 个 `.mjs` 分别执行 `node --check` | `PASS` | 当时的 JavaScript 语法 |
| `node scripts/link-skills.mjs check` | `PASS` | 当时入口名称及双端链接 |
| Markdown 相对链接检查 | `PASS` | 初评范围内目标可达 |
| 15 组布局输入和 12 组计划输入 | 已执行 | 实际 `differences()` 与 `plan()` 的局部行为 |
| 比较、复算和报告反例 | 已执行，发现缺陷 | 内存证据下的逻辑结果 |
| Chrome、Edge 真实浏览器回归 | `NOT_VERIFIED` | 初评没有重新执行 |
| 安装、更新跟随、解除和冲突保护回归 | `NOT_VERIFIED` | 初评仅检查当前链接 |

初评遵守只读限制，没有运行会创建临时文件的两套正式测试。根目录 `require.resolve('playwright')` 返回 `MODULE_NOT_FOUND`，仅说明当时的默认解析失败。浏览器接口、Canvas、图像解码和文件读取使用内存替身。比较、判定、复算和报告使用当时源码。临时探针未作为正式测试入库，以下输入可供后续建立可重复的回归用例。

| 有限检查 | 实际观察 |
| --- | --- |
| 页头 `122px` 变为 `228px`，字号 `16px` 变为 `20px` | 各自检出 `height`、`fontSize` 差异 |
| 改背景或布局 | 分别检出 `backgroundColor`、`display` 差异 |
| 弹层缺失、重复或不可见 | 检出 `count` 或 `visible` 差异 |
| 根字号改变或横向溢出增加 | 检出对应差异 |
| 坐标容差 2 CSS px | 恰好 2 时未报差异，2.001 时检出 |
| 模拟 100 个像素，通道容差 10，比例上限 1% | 通道差恰好 10 不计入。超过容差的 1 个像素通过，2 个像素失败 |
| 实现版本不符、实现截图早于基准、设备像素比（DPR）不符 | 拒绝比较 |
| 单改失败结果为通过，替换截图、差异图、基准或实现测量，移除实现截图 | 复算拒绝 |
| 更改计划中的实现版本 `revision` 或放宽阈值，再复用旧证据 | 复算拒绝 |

### 优先处理的问题（Priority Findings）

**A01 · P0 · 报告文案与结果冲突。** [generate-report.mjs 第 16 行](../../skills/frontend-ux-verification/scripts/generate-report.mjs#L16)固定输出“所测样式逐项相等”。内存样例的 `fontSize` 从 `16px` 变为 `20px` 时，标题为 `FAIL`，明细也列出差异，正文却仍出现该表述。建议明确标为判定要求，或根据实测动态生成。测试同时核对标题、说明、明细和退出码。

**A02 · P0 · 证据字段缺失或相互矛盾。** [采集代码第 12–14 行](../../skills/frontend-ux-verification/scripts/extract-layout-metrics.mjs#L12)记录 12 个样式属性。[加载器第 15–29 行](../../skills/frontend-ux-verification/scripts/visual-comparison.mjs#L15)仅强制检查其中 6 个。以下人为构造的异常证据暴露了校验缺口，不能据此推断正常浏览器必然生成这些记录。

| 输入 | 初评观察 |
| --- | --- |
| 两侧都缺 `lineHeight` | 比较与复算均为 `PASS` |
| 两侧均缺平台、系统版本、语言和时区 | `PASS` |
| 两侧高度均为负数，或宽度均为零，同时声明可见 | `PASS` |
| 仅实现缺 `lineHeight` | 首次比较为 `FAIL`，序列化存档后复算不一致 |

建议从同一字段定义生成采集与校验要求。检查类型、值域、完整性及字段关系。证据不足时记 `NOT_VERIFIED`，保留其他已证实的失败。区分“实测元素不存在”和“记录没有测量字段”。

**A03 · P0 · 滚动状态未核对。** [布局测量第 20、25–42 行](../../skills/frontend-ux-verification/scripts/extract-layout-metrics.mjs#L20)记录 `scroll`，差异函数未比较。模拟其他读数和像素均相同时，仅把实现纵向位置从 0 改为 900，或删除实现的滚动记录，比较和复算都返回 `PASS`。应按场景核对顶部、末端或容器位置。页面高度不同可以事先约定等价位置，不宜一律要求数值相同。

**A04 · P0 · 图片尺寸与计划未充分关联。** [比较引擎第 44–45、75–89 行](../../skills/frontend-ux-verification/scripts/visual-comparison.mjs#L44)检查两张图是否同尺寸。模拟计划视口 10 × 10、DPR 为 1，两侧图像均为 5 × 5，比较与复算仍为 `PASS`。建议核对实际截图尺寸与计划视口、DPR 的对应关系，用真实浏览器验证非整数 DPR 的取整规则。

**A05 · P0 · 版本标识不能独立证明时效。** 两份模拟记录都来自 2023 年，标识与顺序一致时仍为 `PASS`。[工具说明第 9 行](../../skills/frontend-ux-verification/references/automation.md)已披露这一限制。历史复算可以成立，当前交付仍需核实计划、运行制品、配置、数据和基准。建议绑定批次及制品身份。依据变更决定重验范围，不采用统一的截图失效天数。

## 六、防漏验和防误报（Integrity Enforcement）

### 仍可能被跳过的检查（Remaining Risks）

| 风险 | 已有防护 | 缺口 |
| --- | --- | --- |
| 只测成功路径或遗漏弹层 | 先列计划、V08、场景清单 | 缺少逐项核对整份计划的工具 |
| 放宽阈值 | 摘要约束已有计划和证据 | 若重新生成宽松计划和整套证据，工具不能判断是否获批 |
| 只测共同外框 | 使用说明要求检查关键元素 | `plan()` 接受仅选 `body` 或多个名称指向同一个元素 |
| 基准和实现落到同一页面 | 拒绝完全相同的 URL | 仅查询参数或片段不同的入口仍可通过计划校验 |
| 使用旧证据 | 核对声明版本、摘要和取证先后 | 缺少对实际运行制品的独立核查 |
| 隐藏失败批次 | 创建新目录，禁止覆盖现有结果 | 缺少完整批次索引 |
| 自检冒充独立验收 | Skill 规定角色边界 | 缺少统一的执行者关系和来源字段 |
| 局部成功掩盖整体缺口 | 契约规定失败优先 | 缺少跨场景汇总程序 |

初评中，`plan()` 接受 `maxRatio=0.999`。模拟 3 个差异像素占 100 个像素的情形，原上限 1% 时失败。重建上限为 99% 的计划和配套记录后通过。计划还接受部分格式不完整的步骤，取证阶段才进一步检查操作。计划被解析只说明通过该阶段的检查。宽松阈值或同一页面的不同路由可能有合法用途，须以事先批准的验收条件判断。

### 从应验清单核对结果（Acceptance Reconciliation）

在现有契约上补充轻量、机器可读的验收计划。独立验收者从需求和确认稿建立应验清单，先确认预期、必要维度、目标环境、阈值和排除依据。再逐项关联实际记录。额外发现、重复项、无效证据与缺项分别列出。不得用已提交的成功记录反推范围。

| 虚构场景 | 必验维度 | 证据 | 判定 |
| --- | --- | --- | --- |
| S01 主体 | V03–V07 | 同条件对稿满足约定 | `PASS` |
| S02 弹层 | V08 | 未取得对应记录 | `NOT_VERIFIED` |
| S03 返回 | V10 | 违反已确认的草稿保留要求 | `FAIL` |
| S04 过期操作 | V11、V12 | 未执行 | `NOT_VERIFIED` |
| 整体 | 本次必要项 | S03 失败，S02 和 S04 仍待验证 | `FAIL` |

修复后若只有 S03 复验通过，其他必要缺口仍在，整体为 `NOT_VERIFIED`。空清单或范围未明确时不得判通过。只有核实全部不适用并说明依据后才能记 `NOT_APPLICABLE`。所有适用的必要项都有充分证据时，才在限定范围内报告 `PASS`。例外批准、人工确认和发布许可另列。

建议复用项目现有记录，按需补齐以下字段。表中是拟议的通用交接信息，不能直接把新字段加入当前 `plan.json`，其读取器会拒绝未声明字段。

| 字段 | 用途 |
| --- | --- |
| `contractVersion`、`planId` | 标识兼容契约及已批准的验收计划 |
| `scenarioId`、`baselineVersion` | 关联场景与确认稿 |
| `revision`、`artifactDigest` | 定位实现版本和运行制品。无法取得制品摘要时说明核实方式和限制 |
| `runId`、`environment` | 区分每次执行、目标端和实际环境 |
| `requiredChecks` | 记录必要检查及依据 |
| `evidenceSource` | 区分开发自检、材料复核和独立实测 |
| `verdict` | 保存四种统一判定之一 |

### 三层保障与纠错（Trust Boundary）

1. 由 G01–G12 约束 Agent 的报告行为。已知缺陷、未验证项、批准例外和后续决策分别记录。
2. 由工具检查计划、版本、证据、漏项和结论的一致性。保留失败批次和复验批次，避免只展示最好的截图。
3. 由独立验收者或宿主核实原始依据、实际制品和授权。修改标准前保留原版本、原判定、批准人、理由和影响范围。发现误报后按 G12 纠正并核查后续交接。

若同一 Agent 可以重写计划、基准、阈值、实现及最终报告，摘要只能核对记录之间的一致性。审批依据须能独立追溯。这些措施能降低风险，无法保证任何 Agent 都会遵守规范。

## 七、运行时体验保障（Runtime UX Assurance）

案例 8 记录了 107 组截图通过后仍出现登录检查页闪烁。该数字来自当时的报告。结合[实施检查](../../skills/frontend-ux-implementation/references/runtime-state.md)和[验收反例](../../skills/frontend-ux-verification/references/verification-checks.md)，建议在验收包中增加以下虚构样例。

| 受控操作 | 应观察的结果 |
| --- | --- |
| 重新获得焦点，分别模拟复核成功、失败和失效 | 中间帧是否误显页面、丢失输入或短暂允许写入 |
| 请求 A 后发出 B，让 B 先返回 | A 的迟到响应能否覆盖当前对象 |
| 提交后修改输入，再返回原请求的拒绝结果 | 是否仍能看到原失败，是否误触发重提 |
| 确认框打开后撤销权限 | 原操作是否失效，服务端有没有发生写入 |
| 操作跨越截止时刻，再延长期限 | 按钮、提示、权限是否一致，过期操作是否在延期后才生效 |
| 超时后收到成功响应，期间尝试重试 | 是否能核实原结果，是否发生重复提交 |
| 列表数量相同但成员改变 | 汇总、选择、预览和实际操作对象是否同步 |

保留事件顺序、关键时刻、过渡帧、最终状态和实际副作用。只在获准的隔离环境中使用虚构数据。当前已有检查方法，尚无覆盖以上场景的自动化套件。

## 八、公开项目准备（Open Source Readiness）

### 首次发布前的缺口（Publication Gaps）

| 项目 | 初评状态 | 建议 |
| --- | --- | --- |
| 项目介绍与快速开始 | 已有介绍和部分命令 | 补双重质量目标、架构、最小完整演练和结果解释 |
| 全局规则与 Skill 安装 | 已有链接工具，全局启用说明不足 | 分开说明安装、启用、核对、升级和回退 |
| 自动化依赖与示例 | 有视觉说明和两套测试，缺少可复现依赖与完整样例 | 明确运行环境，准备独立虚构样例 |
| `LICENSE` | 缺失 | 由维护者确认授权范围及许可，不自行指定 |
| `CONTRIBUTING.md`、`SECURITY.md` | 缺失 | 明确修改边界、提交证据、脱敏和问题反馈方式 |
| `CHANGELOG.md`、版本与标签 | 缺失 | 记录变更、兼容性与升级步骤 |
| 持续集成（CI） | 缺失 | 将结构、反例和分发验证加入自动回归 |
| 案例公开范围 | 有项目目录别名、历史时间、提交和业务背景 | 公开前复核可披露内容，避免携带原始会话、个人信息、凭据与真实业务数据 |

### 版本和持续集成（Versioning and CI）

建议初期采用仓库统一的语义化版本（SemVer），三个通用 Skill 随仓库发布。全局规范维持稳定 G 编号并保留变更历史。共享契约单列兼容版本，自动化证据沿用 `schema` 并定义兼容策略。适配包记录上游版本、宿主版本和生成来源。现阶段无需三套独立发布周期。

| 拟议 CI 检查 | 验证内容 |
| --- | --- |
| Structure | Skill 名称、入口、必需目录和模板 |
| References | Markdown 链接、共享契约引用和旧路径 |
| Contract | 状态、字段、模板与汇总判定的一致性 |
| Link Installer | 隔离主目录中的安装、更新跟随、重复安装、冲突和解除 |
| Visual Regression | 正常对照与布局、字体、背景、弹层反例 |
| Evidence Integrity | 证据修改、漏项、缺字段、过期和版本不符 |
| Runtime Scenarios | 异步、闪烁与时间边界反例 |
| Distribution | 离开源码目录后的包内路径、依赖和安装 |

先覆盖 Node.js 和 Chromium。根据声明的支持范围增加 Chrome 和 Edge。其他平台没有实测记录时保持未验证。以上是规划中的检查，初评时仓库没有 `package.json` 和 CI 工作流。

## 九、SpecLite 与其他宿主（Integrations）

### 适配基线（Host Snapshot）

[原接入提案](../../integrations/speclite/speclite-ux-skills-proposal.md)记录的是 2026-12-28 的核对结果。初评于次日只读抽查本地源码和订单项目安装副本。

| 对象 | 原提案记录 | 初评复核 |
| --- | --- | --- |
| SpecLite 版本 | `0.4.1` | `0.4.2` |
| 分支与 HEAD | `codex/canonical-skill-translations`，`b44fd84` | `main`，`d02f6b8`，工作区有既有改动 |
| 默认源包 | `core=19`、`sdlc=50` | 同样为 19 + 50 = 69 |
| 订单项目安装版本 | `0.4.1` | `0.4.1` |

逐字节比较九个 Skill 入口、九个拟接入工作流文件及 CR 共享契约。每端核对 19 个文件，均与当时源码一致。未比较全部包和英文镜像。`speclite-flow-gate` 相对原提案的提交已有变动。未在宿主安装、升级、卸载、打包或执行工作流。

SpecLite 的 `docs/reference/canonical-source-layout.md` 第 50–52 行将跨技术栈的 UX、PRD、Story 和 Code Review 工作流归入 `sdlc`。建议三个包全部留在该模块。仅安装 `core` 的项目保持原状，不依赖 React、Vue 等可选模块。

| 目录相对 `assets/source/speclite/sdlc-skills/` | 拟议菜单码 |
| --- | --- |
| `2-plan-workflows/speclite-ux-design-consistency` | `UDC` |
| `4-implementation/speclite-frontend-ux-implementation` | `FUI` |
| `4-implementation/speclite-frontend-ux-verification` | `FUV` |

沿用 `module-help.csv` 的非 `_meta` 记录，建议 `required=false`。使用固定上游版本生成宿主包，重写名称和跨包引用。将模板映射到 `assets/`，私有工具置于 `scripts/`。从同一安装目标的 `{skills-root}` 解析契约，避免使用开发者的全局目录。检查中英文入口、`metadata.version`、`CHANGELOG.md` 和受影响的分发清单。

### 九个工作流的最小接入（Workflow Changes）

[原提案第 23–37 行](../../integrations/speclite/speclite-ux-skills-proposal.md)保留了具体插入位置和建议文案。复评时应按步骤标题核实当前版本。对没有用户界面的任务跳过专项流程。必要项缺少环境时先考虑获准的等价证据，仍缺证则保留 `NOT_VERIFIED`。

| 工作流 | 应执行或消费的内容 |
| --- | --- |
| `speclite-create-prd` | 只核对角色、动作、结果与恢复等业务能力，布局交给 UX |
| `speclite-create-ux-design` | 草案展示前核对覆盖和遗漏，只有取得确认的部分进入基准 |
| `speclite-implementation-readiness-check` | 只读核对需求、UX 和架构。分别报告缺稿和已确认冲突 |
| `speclite-create-story` | 将场景、基准、未决项和计划带入 Dev Notes 与 Evidence Plan。保留实施证据占位 |
| `speclite-dev-story` | Step 2 核实基准，Step 7 逐项自检，Step 9.1 再对照实际版本和交接记录 |
| `speclite-code-review-01-reviewer` | 仅 B3 追加 UX 核查，保留原验收审计员、B1 盲审、B2 边界审查及分层要求 |
| `speclite-code-review-02-evaluator` | 逐项独立核实版本、证据和反例，区分需要修复、仅需补证和待决事项 |
| `speclite-code-review-03-fixer` | 按裁决执行 `patch` 或 `verify-only`。补证不得改变生产语义，随后交给新一轮独立审查 |
| `speclite-code-review-06-finalizer` | 只消费本轮有效结论，缺证、失败或过期时停止收口。保留 CR04、CR05、最新 gate 和 tracker 前置条件 |

**漏检路径。** 初评时 `speclite-dev-story/references/workflow-steps.md` 第 92 行规定，若无未完成任务，直接进入 Step 9。这会跳过原提案中的 Step 2 和 Step 7。建议在第 277–284 行已有的 Anchor Evidence Summary 处补一句指引。

> 涉及界面时，按当前实现版本逐项核对开发自检记录和应验场景。列明失败、缺证和待独立验收范围。

**升级风险。** 实际发现的源包与 `src/validation/rules/manifest-schema.ts` 第 92–162 行的固定清单数量不同。`core` 发现 19 个，清单列 18 个。`sdlc` 发现 50 个，清单列 48 个。差集为 `speclite-drawer-er-modeler`、`speclite-create-technical-solution-document` 和 `speclite-code-review-contract`。

该文件第 427–454、557–568 行按来源和已选模块检查列出的必需包。现有差集不足以证明宿主缺陷。先明确旧安装兼容策略，再验证新包发现和完整性，不直接把三个包追加为所有历史安装的必需项。若只增加三包，默认发现数量预计为 19 + 53 = 72。

### 裁决与分发边界（Decisions and Distribution）

UX 四状态保留在检查记录中。宿主核对 `reviewSourceHash`、`scopeHash`、series、round、分层完成情况和收敛条件。实质性阻塞交由 CR02 判定 `FIX_REQUIRED`，单纯补证考虑 `VERIFY_REQUIRED`，需求或授权未决考虑 `DECISION_NEEDED`。维持 CR v2、Flow Gate、runner、CR04、CR05 与原状态管理机制。文字指引本身不能强制拦截漏测。

建议按需选择文档引用、固定版本 Skill 包、工作流集成三种深度。宿主专用变化留在 `integrations/<host>/`。在隔离环境验证纯后端任务、正常界面、功能全过但无对稿、布局偏差、遗漏弹层、旧截图、审查层缺失和补证后的独立复查。再检查仅装 core、双端安装、可选模块组合、升级、冲突保护、重复更新、卸载与回退。正式接入前按宿主治理要求完成构建、检查和打包。

## 十、优先级与验收依据（Roadmap）

优先级表示本项目的建议实施顺序，与宿主单条缺陷的严重级别分开管理。每项完成情况须按新证据复核。

### P0 修复已知缺陷并完善验证基础（Foundation）

| 编号 | 工作项 | 完成依据 |
| --- | --- | --- |
| P0-01 | 完成 `rules/` 文档迁移 | README、方法论、案例、适配说明指向同一源，旧路径明确标为兼容 |
| P0-02 | 修正报告矛盾文案 | 样式不同时，标题、正文、明细和退出码一致 |
| P0-03 | 完整校验取证字段 | 缺字段、非法尺寸、矛盾状态和错误环境不能通过 |
| P0-04 | 核对截图尺寸及滚动状态 | 不可比证据不能通过，等价位置有明确依据 |
| P0-05 | 明确契约版本及执行批次 | 设计、实施、验收、制品及自动化记录可以关联 |
| P0-06 | 建立应验清单与结果对账 | 空清单、漏测、缺证不能通过。已知失败优先且保留其他缺口 |
| P0-07 | 补自动化反例回归 | 已发现问题有可重复用例，保留正常对照和边界值 |
| P0-08 | 重跑真实浏览器及隔离安装验证 | 按实际环境保留当前版本的命令、结果、限制和未测项 |

### P1 完善可执行性和公开发布条件（Productization）

| 编号 | 工作项 | 预期产物 |
| --- | --- | --- |
| P1-01 | 完善三个 Skill 的交接条件和模板 | 可追踪到需求、场景、版本、来源及复验的记录 |
| P1-02 | 增加运行时反例和可重放样例 | 可控制时序并观察副作用的虚构流程 |
| P1-03 | 验证真实 Agent 触发和渐进式加载 | 命中、误触发、遗漏和降级记录 |
| P1-04 | 只读检查规则安装及引用 | 分开报告全局配置、规则路径与 Skill 链接 |
| P1-05 | 明确 Node.js、Playwright、浏览器依赖 | 经过验证的环境和可重复安装说明 |
| P1-06 | 建立 GitHub Actions CI | 正常和反例检查都能复现 |
| P1-07 | 完善 README、快速开始、贡献和安全说明 | 外部使用者能独立完成一次演练并报告问题 |
| P1-08 | 确定许可证、版本策略和变更记录 | 经维护者确认的许可与兼容策略 |
| P1-09 | 完成公开范围与隐私审查 | 明确案例和证据的公开边界，核实具体发布内容 |
| P1-10 | 刷新 SpecLite 接入方案和兼容性设计 | 当前宿主版本依据、Step 9 核对、升级与回退计划 |

### P2 验证宿主集成并持续迭代（Ecosystem）

| 编号 | 工作项 | 预期产物 |
| --- | --- | --- |
| P2-01 | 经单独授权后接入 SpecLite 三个专项 Skill | 可定位来源的三个 SDLC 包 |
| P2-02 | 隔离回归九个工作流 | 界面任务、非界面任务和异常分支的对照记录 |
| P2-03 | 建立适配包生成与来源追踪 | 能从固定上游版本复现宿主内容 |
| P2-04 | 验证安装、升级、回退和卸载 | 原有项目制品、用户定制和全局技能受保护 |
| P2-05 | 按实际需求增加其他宿主 | 独立的适配文档、映射和测试 |
| P2-06 | 积累通用失败案例及回归样例 | 新案例可追溯到规则和检查方法 |
| P2-07 | 评估更多设备和平台 | 目标设备实测结果及未覆盖环境 |

## 十一、实施顺序与结论（Rollout and Assessment）

| 批次 | 范围 | 目标 |
| --- | --- | --- |
| 1 | README、规范引用、方法论、案例、接入约定 | 同步规则迁移，明确维护权 |
| 2 | 自动化脚本和对应测试 | 修复已复现的问题，保留反例 |
| 3 | 共享契约、三个 Skill 和模板 | 完善证据索引、独立验收与场景对账 |
| 4 | 依赖、测试、CI、开源文档 | 建立可复现的交付方式 |
| 5 | SpecLite 接入方案 | 刷新宿主依据，准备正式实施清单 |
| 6 | 单独授权的外部适配 | 实测安装、工作流、升级和回退 |

第一批可按授权拆分。只调整 README 时，其他引用仍须逐一复核。从第二批开始建议隔离工作区，防止实验性改动进入双端全局 Skill。每批独立检查和确认，记录范围、版本、失败和剩余风险。

**初评结论。** 定位和分层合理，G01–G12 内容较完整。三个 Skill 基础设计清晰，共享契约需要补版本和批次。单场景工具已有局部识别能力，异常证据校验和报告存在可复现缺陷。选择性验收与运行时体验主要依赖人工。双端链接当时有效，真实浏览器回归、正式分发和 SpecLite 集成尚未验证。优先控制错误通过路径，再扩大自动化和宿主范围。

## 相关文档（Related Documents）

| 关系 | 文档 |
| --- | --- |
| 当前入口 | [项目 README](../../README.md) |
| 规则依据 | [AI Agent 验证真实性与交付诚信规范](../../rules/agent-verification-integrity.md) |
| 方法与案例 | [通用方法](../ux-consistency-guidelines.md) · [11 类返工案例](../ux-consistency-case-review.md) |
| 交接与自动化 | [共享契约](../../skills/frontend-ux-verification/references/ux-consistency-contract.md) · [本地视觉对比工具](../../skills/frontend-ux-verification/references/automation.md) |
| 宿主适配 | [接入约定](../../integrations/README.md) · [SpecLite 接入提案](../../integrations/speclite/speclite-ux-skills-proposal.md) |
