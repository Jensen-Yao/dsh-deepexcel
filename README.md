# Deepcel 工作簿

> 在线实机演示与交互介绍：**[https://jensen-yao.github.io/dsh-deepexcel/](https://jensen-yao.github.io/dsh-deepexcel/)**

把 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) Web 与 Windows 桌面客户端变成一张 **简体中文版 Microsoft Excel 工作簿**：实心 `#217346` 绿底「文件」与状态栏、纯白 7 组彩色「开始」功能区、顶部居中 `<会话名> - Excel`（点击即搜索）、右上角微软账户席位、单行 `[✕ ↑ fx]` 编辑栏、满宽 `72×19px` 零漂移网格、单元格化对话、工作表标签与真实全局网格字号缩放。

原皮肤来自 `Small-tailqwq/dsh-deepcel`（v1 cordis 插件），本仓库按 `@linxin666/dsh-client-ui-skin-center` 的 `skin-manifest-v2` 契约构建为纯资产目录，**3.2 版按简体中文版 Excel 实机像素全面重构并补齐真实全局网格与字号缩放、可点击行列标与拖拽框选、真 Excel 弹出菜单、名称框轮次导航、120fps 滚轮直通与 Windows 桌面端无缝适配**。

## 全功能席位对照（零功能丢失）

| 简体中文 Excel 席位 | Deepcel 工作簿映射 |
| --- | --- |
| **标题栏左侧快速访问** | 导航窗格抽屉（展开/收起完整侧栏工作区）、导出 Markdown、撤销/恢复、新建会话、工作簿菜单 |
| **标题栏居中 `工作簿1 - Excel`** | 当前会话名 + `- Excel`，外观与真 Excel 完全一致，**点击直接唤起原生会话搜索**（快捷键 `Alt+Q`） |
| **标题栏右上微软账户位** | **直接停靠原生用户账户**（`用户名 + 圆头像`），点击原样弹出账号/余额/设置菜单；桌面端自动为右上角窗口控制按钮预留安全间距 |
| **绿色「文件」与 9 组选项卡** | **文件（Backstage 绿栏）· 开始 · 插入 · 页面布局 · 公式 · 数据 · 审阅 · 视图 · 加载项** + `操作说明搜索` + 右对齐 `共享` |
| **「开始」7 组 + 全 8 选项卡** | 剪贴板｜字体（`等线 / 11` 真下拉菜单真实改变正文字体字号 + `A▲ A▼` + `B I U` + 5 色填充调色板）｜对齐方式｜数字（`常规`）｜样式｜单元格｜编辑｜右侧 Excel 绿色垂直大盾牌「模式」与无鲸鱼标满宽模型组合框「计算引擎」；「插入 / 页面布局 / 公式 / 数据 / 审阅 / 视图 / 加载项」全部配备彩色图标、快捷模板与插件入口 |
| **编辑栏 `[名称框 ▾] ⋮ [✕ ↑ fx]`** | **名称框点击展开全会话轮次导航**（`B81 / B166 ...` 一键跳转）；**原生 Lexical 输入框**单行 26px 精准对齐、多行自动展开；`✕` 停止生成或彻底清空、`↑` 停靠原生发送钮、`fx` 插入 `/` 指令；输入 `/` 或 `@` **向下弹出**且浮于列标之上；支持 `F2` / 双击空白格直达输入，折叠功能区时控件自动收束为单行紧凑工具条 |
| **编辑栏下方信息条** | 当存在排队消息（`[data-queue-dock]`）时自动展开为 Excel 黄色信息条，空态 `0px` 隐藏；审批卡 / 提问卡 / Todo / Goal 保留在工作表底缘不被压扁 |
| **工作表与右侧任务窗格** | 100% 满宽工作表（CSS 保活抽屉隐藏左侧栏，零 56px 残轨）；`72×19px` 零漂移网格、`◢` 全选角块与可点击行列标（整列/整行选中）、空白格拖拽框选 `B2:E5` 与方向键/`Shift+方向键` 格间移动；对话正文按合并单元格渲染、Markdown 表格直贴 Excel 网格；右栏打开时列标与正文同步收敛不裁切；隐藏全部 DeepSeek 品牌标志与 Windows 桌面浮动「应用/编辑」菜单 |
| **工作表标签栏** | 现代双箭头 `◂ ▸` + 当前工作区会话标签（点击切换、右键原生菜单）+ 标签末尾圆圈 `⊕` 新建会话 + 可拖动水平滚动条 |
| **实心 `#217346` 绿底状态栏** | `就绪 / 正在计算…`、纯白无药丸速度与上下文、实时镜像 `dsh-usage` 今日消费与余额、选区行数与字符统计、视图切换、以及**真实同步缩放整张工作表列宽/行高/选区与全部正文字号的 `− ━━|━━ + 100%` 滑块（亦支持 `Ctrl + 滚轮` 缩放）** |

## 安装

需要 Python 3（仅使用标准库）：

```sh
python tools/install.py                   # 安装为 deepcel 并同步 dsh-market.provenance.json
python tools/install.py --id deepcel-dev  # 换一个 id 并排安装用于测试
python tools/install.py --check           # 检查 provenance 哈希是否一致
python tools/install.py --home D:\dshhome # 指定 DSH_HOME（默认 $DSH_HOME 或 ~/.dsh）
```

随后在 DSH 中打开 **设置 → Web 扩展 → 皮肤**，选择「Deepcel 工作簿」即可。

## 目录

```
skin.json                    # v2 清单（3.2.0）
skin.css                     # 简体中文 Excel 外观 token、顶栏、功能区、编辑栏、行列标、标签栏、绿底状态栏、Backstage
patches.css                  # 原生 DOM 改造（CSS 抽屉保活、列标留白、单元格化正文、向下自动补全、右栏任务窗格、浮层治理）
hooks.mjs                    # SkinHooks：全席位停靠、批处理布局、真实缩放拖动、导出与零残留卸载
dsh-market.provenance.json   # 皮肤中心信任校验哈希（由 tools/install.py 生成）
preview/                     # 脱敏实机 light.webp / dark.webp
tools/install.py             # LF 统一 + provenance 哈希生成 + 安装
tools/smoke.mjs              # 静态/图标完整性/CSS 安全零告警/无泄漏/无 rAF 定时器兜底回归测试
docs/index.html              # 项目展示主页
```

## 工程与安全契约

- **hooks 信任模型**：皮肤中心按磁盘原始字节比对 `dsh-market.provenance.json` 中的 sha256，一律使用 `python tools/install.py` 统一 LF 并同步哈希。
- **性能与零泄漏**：遵循 `skin-center` 性能指南（R1/R3/R4/R5/R6）——独立 120fps 滚轮直通路径（滚动零停靠扫描）、单调度器 `rAF + 120ms timer + visibilitychange`、`MutationObserver` 跳过流式文本高频变动、两阶段批处理读写避免强制回流、卸载对称移除全部监听与属性。
- **CSS 安全零告警**：通过 `skin-center` 的 `transformSkinCss` 校验，0 违规、0 `[class*=...]` 告警，不修改 `dsh-model-palette` 源码。
- **回归测试**：改动后运行：

```sh
node --check hooks.mjs && node tools/smoke.mjs && python tools/install.py --check
```

## 诊断

浏览器控制台提供 `window.__deepcelWorkbook`（`state`、`docks`、`slots`、`layout()`、`setDrawer(bool)`、`dispose()`）。

## 许可与商标

BSD-3-Clause，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。Deepcel 是独立的社区项目，与 Microsoft 没有关联；仓库不包含 Microsoft 的代码、图标、字体或其他素材。Microsoft Excel 是 Microsoft 公司集团的商标。
