# AI Agent 界面一致性（Agent UX Consistency）

功能测试通过，能证明页面还原了设计吗？一次订单系统交付里，277 项自动化测试通过了，用户打开页面后却发现页头、字体和底栏都偏离确认稿。这套方法让设计、开发和验收围绕同一个用户场景交接，明确说明哪些结论有证据、哪些还需核实。

[通用方法](docs/ux-consistency-guidelines.md) · [11 类返工案例](docs/ux-consistency-case-review.md) · [共享契约](skills/frontend-ux-verification/references/ux-consistency-contract.md) · [SpecLite 接入方案](integrations/speclite/speclite-ux-skills-proposal.md)

## 按阶段使用（Workflow）

| 阶段 | 使用的技能 | 交接时应能回答的问题 |
| --- | --- | --- |
| 设计和需求变更 | [ux-design-consistency](skills/ux-design-consistency/SKILL.md) | 每条需求能在哪个入口看到，异常和返回路径是否已确认？ |
| 前端实施和整改 | [frontend-ux-implementation](skills/frontend-ux-implementation/SKILL.md) | 实现依据哪一版设计，自检覆盖了哪些端、状态和弹层？ |
| 独立验收和复验 | [frontend-ux-verification](skills/frontend-ux-verification/SKILL.md) | 实际运行的版本与确认稿差在哪，是否有遗漏或过期证据？ |

例如，开发者提供了功能测试结果和列表截图，验收计划还要求确认取消操作能返回原位置。没有这条路径的证据时，返回行为记为 `NOT_VERIFIED`。复测发现取消导致草稿丢失时，按已确认的保留要求记为 `FAIL`。使用[独立验收模板](skills/frontend-ux-verification/templates/verification-report.md)分别记录两次结论及依据。

## 维护位置（Source Layout）

| 目录 | 维护内容 |
| --- | --- |
| [docs/](docs/) | 方法论和历史案例。复盘中的历史路径、提交与验收记录属于原项目，未收录原始会话和业务数据 |
| [skills/](skills/) | 三个通用技能的源定义。每个目录包含入口、参考资料及模板。共用的交接契约随验收技能维护 |
| [integrations/](integrations/README.md) | 按宿主分目录，保存接入方案、名称映射、宿主差异与后续插件适配。当前 SpecLite 部分仅为建议方案 |
| [scripts/](scripts/link-skills.mjs) 和 [tests/](tests/link-skills.test.mjs) | 本机技能链接的安装、核对、解除及隔离测试 |

通用行为改在 `skills/`。仅对某一宿主有效的变化放到 `integrations/<host>/`。共享契约与技能之间使用相对路径，分发时一起保留三个目录和内部结构。

## 两端共用源定义（Local Installation）

在支持目录软链接的本机，从仓库根目录运行以下命令。链接工具仅使用 Node.js 内置模块。操作前核实仓库可信，检查当前分支和本地改动。

```sh
node scripts/link-skills.mjs check
node scripts/link-skills.mjs install
node scripts/link-skills.mjs check
```

初次检查若返回 `missing`，表示还未安装。默认同时管理 `~/.agents/skills/` 和 `~/.claude/skills/` 下的三个同名入口。命令末尾可加 `agents` 或 `claude` 单独指定一端。

- **跟随更新。** 两端各自直接链接到当前工作区的 `skills/<name>/`。编辑、切换分支或更新本地检出后，下次从文件系统读取时就能看到变化，包括未提交的改动。工具不从远程拉取。已加载的会话可能保留旧上下文，更新后在新会话核对。开发实验版本时，宜使用独立工作区，避免影响全局入口。
- **避免覆盖。** `check` 只读。退出码 0 表示全部已链接，1 表示缺少入口，2 表示配置、来源或同名冲突等错误。遇到 `conflict`，先对比差异，把需要保留的旧目录备份到技能搜索路径之外，再安装。重复安装会保留已有的正确链接。
- **迁移和解除。** 移动仓库前从旧位置运行 `node scripts/link-skills.mjs unlink`，再从新位置安装并检查。解除命令仅移除指向本工作区的三个技能入口，保留源定义和其他技能。恢复旧版本时再将对应备份放回原位。
- **全局指令。** 链接工具不改写个人 `AGENTS.md` 或 `CLAUDE.md`。文档提及的 G01–G12 是原环境共用的验证规则。其他环境应核对本机规范引用及实际启用范围。技能所用的结论与交接约定见[共享契约](skills/frontend-ux-verification/references/ux-consistency-contract.md)。

## 验证与维护（Verification）

```sh
node --test tests/link-skills.test.mjs
```

上述测试使用临时主目录，覆盖双端更新、重复安装与解除、冲突及缺少源文件。检查实际安装仍需另行运行 `check`。

视觉抽查需要 Playwright 和已安装的浏览器。按[本地视觉对比工具](skills/frontend-ux-verification/references/automation.md)准备依赖和隔离环境，使用虚构样例运行反向测试。

```sh
UX_TEST_CHANNEL=chrome node --test skills/frontend-ux-verification/tests/visual-subset.test.mjs
```

单图比较只覆盖指定场景。发布前分别核实交互、业务结果、目标设备、人工确认与剩余风险。宿主接入时另按[适配约定](integrations/README.md)检查包内路径、触发条件和版本升级。
