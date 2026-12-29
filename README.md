# AI Agent 界面一致性（Agent UX Consistency）

Agent UX Consistency 帮助产品、设计、开发和验收人员用同一组场景核对需求、确认稿与实际界面。它提供一份全局验证规范、三个可独立调用的 [Skill](skills/) 和一套本地视觉抽查工具。可以直接阅读文档，也可以把 Skill 安装到 Codex 和 Claude Code 的技能目录。

一次订单系统交付中，277 项自动化测试全部通过。用户第一次打开页面，仍发现页头变高、表单错行、底栏挤占首屏。主体改好后，又发现 4 个弹层需要返工。[案例复盘](docs/ux-consistency-case-review.md)记录了当时测了什么、报告遗漏了什么，以及下次怎样提早发现这些问题。

[快速上手](#快速上手quick-start) · [验证规范](rules/agent-verification-integrity.md) · [通用方法](docs/ux-consistency-guidelines.md) · [交接契约](skills/frontend-ux-verification/references/ux-consistency-contract.md) · [评估与路线图](docs/plans/2026-12-29-project-review-and-roadmap.md)

## 快速上手（Quick Start）

先选一个用户能完成的动作，写下入口、初始状态、预期画面、操作结果和返回位置。没有安装 Skill 时，可以直接沿用仓库中的模板。

假设确认稿规定，用户编辑资料时可以打开帮助。关闭帮助后应回到编辑页，保留未保存的草稿，焦点回到帮助按钮。

| 阶段 | 选择 Skill | 用这条场景做什么 |
| --- | --- | --- |
| 核对需求与设计 | [ux-design-consistency](skills/ux-design-consistency/SKILL.md) | 给这条路径编号 `S01`。确认从详情页进入帮助时是否要回到详情页，另建 `S02` |
| 实现与自检 | [frontend-ux-implementation](skills/frontend-ux-implementation/SKILL.md) | 两个入口的返回规则均获确认后，按确认稿实现。实际输入草稿，逐个打开、关闭和重开，记录界面与数据变化 |
| 独立验收 | [frontend-ux-verification](skills/frontend-ux-verification/SKILL.md) | 从需求和确认稿重建应验清单，核实运行版本，再独立操作两个入口 |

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

在新会话中请 Agent 指出读到的规范路径，并解释“一个必验项失败，另一个必验项缺证”时怎样汇总。正确结果应保留失败和缺证，整体判为 `FAIL`。旧文档中的 `~/.codex/agent-verification-integrity.md` 是原环境的兼容入口，新安装无需创建。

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

当前仓库尚未声明开源许可证。
