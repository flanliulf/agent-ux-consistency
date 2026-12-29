# SpecLite 三个 UX 专项技能的轻量接入方案（UX Skills Integration Proposal）

**建议将三个技能都放入 `sdlc`。** 设计阶段产出可复查的基准，开发阶段按基准实现并自检，验收阶段独立检查。现有工作流只在处理界面任务时多读一两句指引。沿用既有菜单、制品路径、授权、Story 状态、Flow Gate 和 CR v2 裁决。

**本文是待审方案。** 2026-12-28 只读核对了本机 SpecLite 源工作区与订单项目的安装副本。未修改 SpecLite 或项目安装内容，未执行升级、卸载、打包或工作流回归。

## 一、模块与入口（Module and Discovery）

`core` 面向所有项目，包含跨工作流通用工具。`sdlc` 默认选中，依赖 `core`。这三个技能分别依赖设计、开发和验收场景，且共用同一套交接记录。一起放入 `sdlc` 后，仅安装 `core` 的项目保持原样。三个技能均适用于多种技术栈，无需依赖 Vue、React 等可选生态模块。若以后有大量独立于 SDLC 的调用，再评估提取通用比对工具。

以下路径相对 `assets/source/speclite/sdlc-skills/`。本机通用技能名去掉下表的 `speclite-` 前缀即可。建议将带前缀的版本随 SpecLite 分发，项目内按完整包名调用，避免与全局同类技能混用。

| 拟新增包与目录 | 建议菜单码和阶段 | 可直接使用的 `description` |
| --- | --- | --- |
| `2-plan-workflows/speclite-ux-design-consistency` | `UDC` · `2-planning` | 创建、变更或评审界面需求和原型时，核对 PRD 与 UX 的双向覆盖，列出未决冲突和待确认场景，整理已确认的设计基准。 |
| `4-implementation/speclite-frontend-ux-implementation` | `FUI` · `4-implementation` | 按已确认的 UX 实现或整改页面、组件、弹层及可见状态，保留业务约束，提交开发自检证据。 |
| `4-implementation/speclite-frontend-ux-verification` | `FUV` · `4-implementation` | 对照确认稿独立核验运行中的界面、交互和业务结果，发现偏差、漏测和过期证据，按场景报告。默认不改应用。 |

在 `module-help.csv` 各加一条非 `_meta` 记录，建议 `required=false`，不改变原有前后置关系。目录名 `2-plan-workflows` 与菜单阶段 `2-planning` 沿用现有 `speclite-create-ux-design` 的区分。三个技能均可独立调用。是否必验取决于项目要求及当前验收条件。

## 二、九个现有工作流的最小增量（Minimal Workflow Changes）

保留现有九个 `SKILL.md` 的路由描述和主体。新技能的 `description` 负责匹配独立请求。嵌入式调用需在原工作流实际读取的步骤中增加场景指引，单改入口描述无法确保执行。表内每行给出建议追加的原文。文件路径均相对对应技能的 `references/`，行号仅用于定位本次快照，落地以步骤标题为准。

| 现有技能 | 插入位置 | 建议追加文案 |
| --- | --- | --- |
| `speclite-create-prd` | `steps/step-09-functional.md` 第 108–132 行，§5 Completeness Check 末尾 | 涉及用户界面时，按 `speclite-ux-design-consistency` 的需求检查项核对角色、动作、可见结果和异常恢复。只补业务能力，保留界面布局与实现细节给 UX 阶段。 |
| `speclite-create-ux-design` | `steps/step-13-responsive-accessibility.md` 第 195 行，§7 展示菜单前 | 有界面设计时，用 `speclite-ux-design-consistency` 核对需求、入口、状态和返回路径，随草案展示差异及待确认范围。只将有明确确认依据的场景列入基准，按原菜单保存。 |
| `speclite-implementation-readiness-check` | `steps/step-04-ux-alignment.md` 第 88 行，§5 写报告前 | 涉及界面时，按 `speclite-ux-design-consistency` 只读复查当前 PRD、UX 与架构的覆盖及冲突，把未确认项写入原报告。应有 UX 而缺稿时保留警告，列出受影响场景。 |
| `speclite-create-story` | `workflow-details.md` 第 286–293 行，§5.2.1 的 `evidence_plan` 条目后 | 涉及可见行为时，把设计基准版本及来源、场景编号和未决项写入 Dev Notes，把对应验收条件及取证计划写入 Evidence Plan。保留实现证据占位。 |
| `speclite-dev-story` | `workflow-steps.md` Step 2 第 105 行后与 Step 7 第 228 行后，各一句 | **Step 2**　涉及界面时，先按 `speclite-frontend-ux-implementation` 核实基准和场景，冲突未决时暂停相关实现。 **Step 7**　逐场景对照实现并自检，按原流程将证据和缺口带入 Anchor Evidence Summary，明确自检范围。 |
| `speclite-code-review-01-reviewer` | `review-engine.md` 第 51–56 行，仅 B3，写审计结果前 | 对范围内的可见行为，B3 结合 `speclite-frontend-ux-verification` 核对确认稿、实际表现与本轮证据，分别记录可复现偏差和缺证项。将结论交回原验收审计，保留原分层与发现格式。 |
| `speclite-code-review-02-evaluator` | `evaluator-workflow.md` 第 18–30 行，Step 3 | 对 UX 发现按 `speclite-frontend-ux-verification` 独立核对同版本证据、受影响场景与反例，区分需修复的行为和仅需补证的义务。按原契约裁决。 |
| `speclite-code-review-03-fixer` | `fixer-workflow.md` 第 30 行，Step 4 开头 | 经授权的界面 `patch` 按 `speclite-frontend-ux-implementation` 定点修复，`verify-only` 仅按 `speclite-frontend-ux-verification` 补指定证据。受影响场景复验后按原流程交给新一轮独立审查。 |
| `speclite-code-review-06-finalizer` | `finalizer-workflow.md` 第 33–44 行，Step 3 末尾 | 有界面必验项时，核实当前轮次、范围和版本对应的独立验收结论与证据。存在必要失败、缺证或过期证据时按原流程停止收口，不代替评审人补测或改判。 |

本轮建议不改 CR04、CR05、runner、Flow Gate 实现或 CR 共享契约。仅在设计、开发、独立验收三个主要环节执行对应专项流程。其余入口按职责消费已有记录、查缺口或执行获准的局部复验。上述增量属于工作流指引，不能据此宣称已有自动化硬拦截。

## 三、交接与失败处理（Handoff and Failure Handling）

**一套契约。** 将通用版的 `frontend-ux-verification/references/ux-consistency-contract.md` 收录到验收包。运行时从同一安装目标解析 `{skills-root}/speclite-frontend-ux-verification/references/ux-consistency-contract.md`。设计与开发包只读契约，不连带启动验收。同步重写跨包链接和模板地址，避免依赖本机全局安装。按 SpecLite 目录约定，模板放 `assets/`，私有工具放 `scripts/`。不增加第四个技能或专用状态机。

| 阶段 | 输入与原有输出位置 |
| --- | --- |
| 设计与就绪 | PRD、用户确认及原型 → 在原 UX 规格中承载 `requirement-ux-matrix`、`scenario-inventory`、`design-baseline`。仅在明确确认后记录基准版本。保留原 `actualConsumedPath`、保存菜单与目录约束。就绪检查只写原检查报告。 |
| Story 与开发 | 以 `scenarioId` 对应验收条件，关联 `baselineVersion`、运行制品 `revision`、环境和执行批次 → Story 的 Evidence Plan 与 Anchor Evidence Summary。开发自检标为 `implementation-evidence`。 |
| 验收与复查 | 基准、运行结果与自检证据 → `verification-report` 摘要写在 CR01 现有 Verification Evidence，区分新实测和历史引用。CR02 将逐项依据写回原评估区。差异及获准例外归入 `deviation-register`，保留原始失败。 |

六项记录可嵌入既有制品。只读任务在答复中交接。需长期保存的截图和测量结果引用项目授权位置，避免只引用本轮会清理的 `.tmp`。纳入仓库的证据须按既有规则声明范围，不能自动排除。不得引入真实用户数据或凭据。

- **不涉及界面**　不加载三项技能。若验收清单要求填写，注明依据并记 `NOT_APPLICABLE`。
- **技能或环境缺失**　说明缺少的能力。可按项目规范手工取得等价证据。未取得的必验项记 `NOT_VERIFIED`，列出补验条件。需求或确认依据不清时先请求裁决，继续不受影响的步骤。
- **已有反例**　保留 `FAIL`，同时陈列缺证项。只有当前范围适用的必要项全部实测通过，才可报该范围 `PASS`。功能测试通过、截图相似或用户同意发布均不能替代必要检查。
- **进入正式 CR 时**　UX 四状态仅用于检查结果。B1 只读差异，B2 保持原边界审查，B3 保留验收审计员。缺整层按原 quorum 降级或停止。单项缺证可提交 `verify-required` 候选。CR02 核对 `reviewSourceHash`、`scopeHash`、series、round 和反证后独立裁决。按原契约，实质性 P0/P1 走 `FIX_REQUIRED`，仅补证走 `VERIFY_REQUIRED`，需求或授权未决走 `DECISION_NEEDED`，同时遵循原收敛判定。CR03 不得借补证改生产语义。CR06 保留 CR04、CR05、最新 gate 和 tracker 的所有前置要求。

## 四、落地与验收建议（Rollout and Acceptance）

1. **开发包。** 在独立干净工作区创建三个规范源包，维护中英文入口、`metadata.version` 和 `CHANGELOG.md`。按项目治理规则同步受影响包。检查现有 `module.yaml` 和三条新帮助记录，不引入新模块依赖。已安装的项目副本经安装器更新。
2. **验证包发现。** 当前默认包数为 `core=19, sdlc=50, total=69`。仅加这三个包后预期为 `19 + 53 = 72`。检查 `src/validation/rules/manifest-schema.ts` 第 92 行起的包根清单及旧安装兼容性，避免新清单导致旧项目无法升级。同步 `test/source-and-modules.test.ts`、`test/install-module-selection.test.ts` 及相关 fixtures，补测仅装 core、双目标安装以及可选生态组合。
3. **验证工作流。** 在隔离样例中比较纯后端任务的原流程与输出。对界面任务重放“功能全过但无对稿”“页头尺寸偏离”“遗漏弹层”“旧截图”“三层缺一”和“补证后复查”。预期分别为缺证、失败、按缺项或已证实缺陷区分、证据无效、遵循 quorum、重新独立评审。另设一条证据完整的正常场景，防止所有任务都被阻断。
4. **验证分发。** 在隔离项目中演练升级、重复更新、冲突保护和卸载，确认全局技能、用户定制、项目制品不被覆盖。核实 `.agents` 与 `.claude` 的同目标引用均可解析。按治理顺序先 `npm run build`，再做技能 lint、相关测试、严格来源检查、全量测试与 `git diff --check`，最后运行 `npm run release:packaging-check`。失败时保留原可用版本和证据，按维护流程回退。

## 五、核对依据（Evidence）

- SpecLite 本地源工作区位于 `~/Repos/SpecLite`，分支 `codex/canonical-skill-translations`，HEAD 为 `b44fd84`，有既有未提交变更。依据工作区的 `package.json`、`docs/reference/canonical-source-layout.md`、`docs/reference/canonical-source-governance.md`、`assets/source/speclite/README.md` 与 `assets/source/speclite/sdlc-skills/module-help.csv` 核对归属和维护方式。
- 订单项目 `_speclite/_config/manifest.yaml` 标记安装版本为 `0.4.1`，与上述源码声明版本相同。递归统计源包并核对已装 `skill-index.json`。逐文件比较了九个入口、表中九个工作流文件及 `speclite-code-review-contract/references/cr-contract.md`，本次所查文件与两个安装目标逐字节一致。未比较所有包及英文镜像。
- 全局规范 `~/.codex/agent-verification-integrity.md` 和通用版共享契约提供证据边界。接入方案保留同等要求，SpecLite 用户不必安装本机的全局配置。上述菜单码、文案、包数变化和测试场景均为建议，尚未验证集成效果。
