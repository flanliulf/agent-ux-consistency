# AI Agent 界面一致性（Agent UX Consistency）

Agent UX Consistency 为 Codex、Claude Code 等 AI Agent 提供三项 [Skills（专项技能）](skills/)、一套 [Rules（全局规则）](rules/agent-verification-integrity.md) 和[本地视觉对比工具](skills/frontend-ux-verification/references/automation.md)。团队可以用同一组用户场景核对需求与 UX 设计、按确认稿实现界面，并在独立验收时明确报告哪些检查失败、哪些尚未执行。

[快速上手](#快速上手quick-start) · [验证规范](rules/agent-verification-integrity.md) · [通用方法](docs/ux-consistency-guidelines.md) · [交接契约](skills/frontend-ux-verification/references/ux-consistency-contract.md) · [评估与路线图](docs/plans/2026-12-29-project-review-and-roadmap.md)

## 277 项自动化测试通过，首屏却看不到表单（Case Study）

在一个预售订单系统中，AI Agent 实现了下单流程。测试验证了用户能打开图书详情、搜索目录、放大海报，却没发现**原本排在同一行的三个入口变成了两行按钮**。

左边是原 UX 设计样例，右边是 AI Agent 的初次实现。同样是 393 × 852 的视口，左边已经可以选择数量和领取方式，**右边还看不到预订表单**。

![左侧设计将三个入口排成一行，首屏露出预订表单。右侧实现的按钮换成两行，固定底栏占据近三成屏幕。](docs/assets/case-study/ai-vs-ux-overview.webp)

原样例的页头约 122 px，固定底栏约 71 px。右侧复现时，**页头增高到约 228 px，固定底栏增高到约 249 px**。用户要向下滚动，才能开始填写订单。

> 两张图中的“当前实现”均指整改前的版本。右侧用 20 px 根字号复现用户反馈中的换行，用户当时的浏览器设置未知。默认字号下也有偏差。上述读数用于解释布局变化，不能作为同条件像素回归结果。

![左侧设计中领取方式用卡片选择，标签和输入框同行。右侧实现使用单选框，标签和输入框上下排列。](docs/assets/case-study/ai-vs-ux-form.webp)

左侧用两张可选卡片表示领取方式，标签和输入区域排在同一行。右侧**改用了默认单选框，每个标签又单独占了一行**。

原 UX 样例用一个输入框简化了地址填写。正式业务需要地区联动和独立的详细地址。团队先补齐设计，确认后再整改页面，保留了这些必要字段。

### 当时验证了什么（Verification Scope）

| 检查项 | 首次试用前的记录 |
| --- | --- |
| 自动化测试、类型检查、生产构建 | 277 项测试全部通过，类型检查和构建通过 |
| 主要业务流程 | 在桌面 Chrome 和 Edge 中演练了下单、核款、交付和导出等操作 |
| 首屏、表单、固定底栏及各弹层 | **缺少逐项对照设计的证据** |
| 整体验收 | **未通过**。付款状态的配色和图标已有明确缺陷 |

用户确认主体整改结果后，又发现图书详情、目录、海报和封面 **4 个弹层需要返工**。后来，后台的回归报告显示 107 组截图通过，用户切回页面时仍偶尔看到**登录检查页闪现**。

因此，三个 Skill 按场景交接。设计时列出每个入口和返回路径，开发时对照确认稿自检，验收时独立检查实际画面、操作过程和数据结果。[阅读完整复盘，查看 11 类返工案例及预防措施](docs/ux-consistency-case-review.md)。

## 快速上手（Quick Start）

先选一个用户能完成的动作，写下入口、初始状态、预期画面、操作结果和返回位置。没有安装 Skill 时，可以直接沿用仓库中的模板。

假设确认稿规定，用户编辑资料时可以打开帮助。关闭帮助后应回到编辑页，保留未保存的草稿，焦点回到帮助按钮。

| 阶段 | 何时使用 | 选择 Skill | 用这条场景做什么 |
| --- | --- | --- | --- |
| 核对需求与设计 | 评审新原型时，或需求变更后检查设计有无遗漏时 | [ux-design-consistency](skills/ux-design-consistency/SKILL.md) | 给这条路径编号 `S01`。确认从详情页进入帮助时是否要回到详情页，另建 `S02` |
| 实现与自检 | 按确认稿开发页面，或修复底栏遮挡时 | [frontend-ux-implementation](skills/frontend-ux-implementation/SKILL.md) | 两个入口的返回规则均获确认后，按确认稿实现。实际输入草稿，逐个打开、关闭和重开，记录界面与数据变化 |
| 独立验收 | 交付前核对实际页面，或修复后复查原问题时 | [frontend-ux-verification](skills/frontend-ux-verification/SKILL.md) | 从需求和确认稿重建应验清单，核实运行版本，再独立操作两个入口 |

可以把下面的请求交给负责验收的 Agent，并附上项目中对应的需求、确认稿和运行入口。

> 请使用 `frontend-ux-verification`，只读核对编辑页和详情页的帮助弹层。先列出两个入口的预期，再检查实际返回位置、焦点和草稿。分别报告视觉与交互结果。只在已授权的隔离环境使用虚构数据，无法执行的检查说明缺口。

假设两个入口都已列入必验范围。`S01` 的截图符合约定，关闭时却丢失了草稿。`S02` 尚未实测。验收记录应保留这三项事实。

| 检查 | 判定 | 依据 |
| --- | --- | --- |
| `S01` 打开后的视觉抽查 | `PASS` | 同条件图像和指定元素符合约定 |
| `S01` 关闭后的草稿 | `FAIL` | 重新输入后再次关闭，草稿被清空 |
| `S02` 返回详情 | `NOT_VERIFIED` | 缺少该入口的操作记录 |

**这次验收为 `FAIL`。** 修复草稿问题并复验通过后，如果 `S02` 仍缺证，整体仍为 `NOT_VERIFIED`。确实不适用的检查应注明理由，记为 `NOT_APPLICABLE`。所有适用的必要项都有证据通过，才能报告该范围 `PASS`。

按需使用[设计交接单](skills/ux-design-consistency/templates/design-handoff.md)、[开发自检记录](skills/frontend-ux-implementation/templates/implementation-evidence.md)和[独立验收记录](skills/frontend-ux-verification/templates/verification-report.md)。已有 Story 或验收文档的项目可直接嵌入这些表格。

## 本机安装（Local Installation）

### 链接三个 Skill（Link Skills）

需要 Git、Node.js 和支持目录软链接的文件系统。下文命令适用于 Bash 或 Zsh。链接测试的验证环境为 Node.js `v24.14.1`。链接工具仅使用 Node.js 内置模块。请先检查仓库来源和本地改动，选择一个能长期保留的目录。

```sh
git clone https://github.com/flanliulf/agent-ux-consistency.git
cd agent-ux-consistency
node scripts/link-skills.mjs check
```

首次检查出现 `missing` 且退出码为 1，表示有入口尚未安装。若出现 `conflict` 或其他错误，先核对同名目录及其来源。将需要保留的旧内容备份到技能搜索路径之外，再处理冲突。

确认可以安装后，在仓库根目录创建链接并复查。

```sh
node scripts/link-skills.mjs install
node scripts/link-skills.mjs check
```

默认管理 `~/.agents/skills/` 和 `~/.claude/skills/`。只安装一端时，在每条命令末尾加 `agents` 或 `claude`。双端安装后，`check` 应列出 6 条 `linked` 并返回 0。退出码 2 表示配置、来源、冲突或其他错误。`check` 只读，仅核对入口名称与链接。请在新会话中确认目标 Agent 能发现所需技能。

### 单独启用全局规范（Enable the Rules）

[AI Agent 验证真实性与交付诚信规范](rules/agent-verification-integrity.md) 是 G01–G12 的唯一源定义。它要求 Agent 只报告有证据支持的结论，披露漏测和失败，并将验收、批准例外和发布决定分开记录。

链接工具不会修改 `~/.codex/AGENTS.md` 或 `~/.claude/CLAUDE.md`。若要全局启用，请在仓库根目录运行 `pwd -P`，用输出替换下文的 `<repo-root>`，将这条指令加入所用工具的全局配置。

> 开发、测试、评审和交付前，先阅读并遵循 `<repo-root>/rules/agent-verification-integrity.md`。验证结论不得超出实际执行范围和可复核证据的证明范围。

在新会话中请 Agent 指出读到的规范路径，并解释“一个必验项失败，另一个必验项缺证”时怎样汇总。正确结果应保留失败和缺证，整体判为 `FAIL`。

### 更新和解除（Update and Unlink）

两端各有三个同名 Skill 入口直接链接到本工作区的 `skills/<name>/`，其他技能不受影响。切换分支、拉取更新或编辑未提交的文件，都会影响下一次读取。建议在独立工作区试验改动。链接工具不会自动拉取远程更新。

移动仓库前，从原位置运行 `node scripts/link-skills.mjs unlink`。它仅解除指向本工作区的技能链接。移动后重新安装、检查链接，并更新个人配置中的规范路径。永久停用时也要单独处理自己添加的全局指令。

## 视觉抽查与测试（Visual Checks and Tests）

[本地视觉对比工具](skills/frontend-ux-verification/references/automation.md)使用 Playwright 采集确认稿和实现的截图，测量指定元素，比较像素，并用原始记录复算。只对可信的本地文件或回环服务使用虚构样例。计划中的点击和填写会实际执行。

**一次 `visual-subset` 只检查一个场景、一个视口、一组指定元素和一张视口截图。** `consistent: true` 表示复算结果与存档一致，结果仍可能是 `FAIL`。请另外核实基准是否获批、运行制品是否正确、滚动位置和取证字段是否完整。存在矛盾时保留原始读数并复查。[初评方案](docs/plans/2026-12-29-project-review-and-roadmap.md)列出了已发现的校验和报告问题。

验收者需按[逐维检查表](skills/frontend-ux-verification/references/verification-checks.md)核对其他入口、真实设备、业务写入和运行时序。用前后台切换、乱序响应和过期确认检查稳定截图看不到的问题。

从仓库根目录运行安装工具的隔离测试。它使用临时主目录，不改动实际安装。

```sh
node --test tests/link-skills.test.mjs
```

运行视觉反例测试还需要可从当前目录解析的 `playwright` 和已安装的对应浏览器。也可以将 `UX_PLAYWRIGHT_PATH` 设为已核实的本地 Playwright 包绝对路径。以下两条命令分别使用 Chrome 和 Edge，省略 `UX_TEST_CHANNEL` 时使用 Chromium。

```sh
UX_TEST_CHANNEL=chrome node --test skills/frontend-ux-verification/tests/visual-subset.test.mjs
UX_TEST_CHANNEL=msedge node --test skills/frontend-ux-verification/tests/visual-subset.test.mjs
```

测试会创建并清理临时虚构页面。测试通过说明这些样例下工具给出了预期结果。具体产品的 UX 验收仍需独立执行。

## 维护与接入（Maintenance and Integration）

| 位置 | 维护内容 |
| --- | --- |
| [rules/](rules/) | 所有 Agent 都应遵循的验证和报告约束 |
| [skills/](skills/) | 三个技能的操作步骤、参考资料、模板和验证工具。共享契约随验收包维护，分发时保留三个目录的相对关系 |
| [docs/](docs/) | 方法论、历史案例和评估方案。原项目的会话正文、订单及完整工程证据未收录 |
| [scripts/](scripts/link-skills.mjs) 和 [tests/](tests/link-skills.test.mjs) | 本机链接的安装、核对、解除与隔离测试 |
| [integrations/](integrations/README.md) | 各宿主的命名、触发、产物映射和分发约定。[SpecLite 接入方案](integrations/speclite/speclite-ux-skills-proposal.md)仍是提案 |

各项目自行维护产品需求、设计确认记录、验收阈值和运行证据。共享契约负责关联这些材料。宿主工作流负责正式评审、任务状态和发布授权。

## 开源许可证（License）

本项目采用 [MIT 许可证](LICENSE)。
