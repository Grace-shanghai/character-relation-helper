# Character Relation Helper

An Obsidian plugin for mapping and checking character relationships in novels — for writers building a cast, and for readers trying to keep track of one.

Relationship lines in your notes become an editable Canvas graph. Chinese kinship terms are understood in both directions (母亲 ↔ 儿子/女儿), and the plugin checks that the two ends of a relationship agree.

## What it does

- **Relationship lines → Canvas.** Write `- 母亲：[[陈敏]]` in a character note, or use `relations:` in frontmatter, and generate a `.canvas` graph with labelled, colour-coded edges.
- **Reverse-term inference.** A built-in lexicon of 219 Chinese and 11 English relationships infers the reverse term, taking the person's gender into account (mother → son / daughter).
- **Consistency checks.** Missing target notes, one-way relationships, conflicting terms at the two ends, group membership, and age/timeline reminders.
- **Groups and hierarchy.** Family groups, sibling groups, one leader to many members, families under a clan, and links between groups — rendered as nested Canvas frames. Group links are also drawn as labelled edges between those frames, colour-coded by stance (red = hostile, orange = shifting, green = friendly/cooperative, cyan = clan/affinity, purple = custom). Canvas has no dashed-line style, so colour and label are the distinction.
- **Reader mode.** Drop a `.md`, `.txt` or `.docx` novel onto the reader page, review the locally extracted characters and relationships, optionally tag relations between groups (friendly, cooperative, hostile, shifting), then export notes plus a Canvas.
- **Age and timeline.** Birth year, events and event ages are all optional; ages are derived from events. Checks are reminders only and never edit your notes.
- **Custom lexicon.** Extend or override relationships with a JSON object in settings.
- **Optional depth for long reads.** Relations may carry `since` / `until` / `cause` / `stance` / `intensity`; the Canvas can be sliced to one year or chapter; a separate `address` table records what one person calls another in a given context; alias maps merge common short names into the main one; multiple relation types between the same pair coexist. All optional — without them the plugin behaves exactly as before.
- **Local only.** No network requests, no telemetry, no account.

## Terminology

| Term | Meaning | Syntax |
|---|---|---|
| **Group** (团组) | A collective unit — family, clan, company, department, guild, class. It says who the crowd is, not how two people relate. | `groups:` or `- 团组[家庭]：[[A]]、[[B]]` |
| **Group type** | The word in brackets; drives auto-naming and colour. | `[家庭]` `[部门]` `[兄弟]` |
| **Leader / member** | Roles inside a group. Declaring a leader draws superior–subordinate edges automatically. | `leader:` or `领导 [[X]]` |
| **Parent** | A group nested under a larger group, forming a hierarchy. | `parent:` or `；隶属 家族名` |
| **Relationship** | One person's term for another, with direction. | `- 母亲：[[陈敏]]` |
| **Reverse term** | What you are from the other side's view (mother ↔ son / daughter). | `reverse:` |
| **Lexicon** | The built-in 230 entries (219 Chinese and 11 English) plus your custom term → reverse mapping. | JSON in settings |

## Installation

**From the community directory**

1. Open Settings → Community plugins → Browse.
2. Search for "Character Relation Helper".
3. Install, then enable it.
4. On first run, choose **Reader** or **Author**. You can switch later with the command `人物关系：重新选择读者/作者`.

**Manual installation**

1. Download `main.js`, `manifest.json` and `styles.css` from the latest release.
2. Put them in `<vault>/.obsidian/plugins/character-relation-helper/`.
3. Reload Obsidian and enable the plugin under Settings → Community plugins.

## Usage

Full syntax reference: [USAGE.md](./USAGE.md).

### Author: write relationships and build a graph

1. Write relationship lines in a character note:

   ```markdown
   - 母亲：[[陈敏]]
   - 姐姐：[[陆瑶]]
   ```

   or use frontmatter:

   ```yaml
   relations:
     - target: 陈敏
       role: 母亲
       reverse: 儿子
       certainty: 确定
   ```

2. Run `人物关系：检查一致性` to find missing targets, one-way links and term conflicts.
3. Run `人物关系：补全反向关系` to write the reverse side into the other note's frontmatter.
4. Run `人物关系：生成/刷新关系画布` to build the graph.

Groups use `groups:` in frontmatter or `- 团组[家庭]：[[甲]]、[[乙]]` in the body. A group can declare `leader`, `parent` and `links`.

### Reader: drop a novel, get a graph

1. Run `人物关系：打开读者页（拖入小说出图）`.
2. Drop a `.md`, `.txt` or `.docx` file onto the page, or click to pick one.
3. Review the extracted characters and relationships — rename, keep or delete each row. Above the relationship table, a **person × person matrix** shows kept characters on both axes, with the relationship term written directly in each crossing cell. Two-way kinship terms collapse into one label — `丈夫 / 妻子` → 夫妻, `父亲 + 儿子` → 父子, `姐姐 + 弟弟` → 姐弟, `表哥 + 表妹` → 表亲 — while unmatched terms (同族, 朋友, 交谈…) stay as written (blank = no relation yet; `—` = self; hover shows the original wording and closeness level). Cell shading encodes **closeness in 5 levels**, darkest = closest: 5 = spouse / parent-child / siblings / lovers; 4 = grandparents-grandchild, uncle/aunt-nephew/niece, in-laws; 3 = cousins, clan kin, affinity; 2 = mentor, friend, master-servant, colleagues; 1 = acquaintance / "交谈" and any unclassified term. When a pair has several relations the closest one wins, and a 5-level legend sits under the matrix. Clicking any filled cell focuses that relation term: every cell with the same term stays vivid (others fade), the row and column headers of the people involved are emphasised, and a bar lists them (e.g. click a 父子 cell to light up all father-son cells and the fathers/sons involved). Click again or press the clear button to reset. Early extraction on long novels often only yields "交谈" (all at the lightest level 1); rename the term in the relationship table and the matrix updates instantly.
4. Click **Build graph**. Notes and a Canvas are written to `人物关系助手/读者分析/<book>/`.

Reader extraction is rule-based and runs locally. It finds Chinese names, capitalised English names, and a fixed set of relationship patterns in both languages; it does not resolve pronouns or infer unstated relationships. The candidate list is capped at **20 characters** by frequency — anyone beyond 20 and their relationships are left out and never written to notes or the canvas. Review every row before exporting.

### Commands

Twenty commands, all prefixed with `人物关系：` in the palette:

| Command | What it does |
|---|---|
| 检查一致性 | Find missing targets, one-way links, term conflicts and group issues |
| 补全反向关系 | Write the reverse relationship into the other note |
| 生成/刷新关系画布 | Build the relationship Canvas |
| 在当前笔记插入关系声明模板 | Insert a `relations` template |
| 在当前笔记插入团组声明模板 | Insert a `groups` template |
| 补全团组上下级（领导→下属） | Write subordinate links into the leader's note |
| 检查年龄与时间轴 | Age and timeline reminders only |
| 年龄速查（当前人物） | Ages for each event of the current character |
| 按年份看所有人年龄 | Ages for everyone in a given year |
| 生成/刷新时间轴画布 | Build the timeline Canvas |
| 在当前笔记插入年龄模板 | Insert a `birth` / `timeline` template |
| 打开速查侧栏 | Relationship and age sidebar for the current note |
| 打开作者工作台 | Button-based author workbench |
| 打开读者页（拖入小说出图） | Reader page for dropping a novel |
| 重新选择读者/作者 | Switch role |
| 导出关系图（SVG） | Export the graph as a standalone SVG |
| 导出关系表（CSV） | Export all relationships as CSV |
| 导出关系矩阵（CSV） | Export a person × relation-type matrix, columns ordered by you |
| 导出称呼表（CSV） | Export the `address` table (who calls whom what, and in which context) |
| 复原自动布局 | Clear dragged positions and rebuild the canvas |

### Embed a graph in a note

Put a `character-graph` block in any character note and the graph renders inline, in reading view and live preview:

````markdown
```character-graph
depth: 1
height: 360
```
````

- `depth` — how many hops from the current note to follow (1 by default, or `all`).
- `height` — canvas height in pixels.

Drag any node to rearrange the layout; positions are saved per character and restored next time. Click a node to open that note.

### Settings

Character folder, canvas output path, reader output folder, body parsing, colour by relationship, show group frames, draw group-link edges, **colour person edges by stance**, **canvas slice year/chapter**, **alias map (JSON)**, default age mode, story year, show age on canvas, timeline canvas path, talk threshold for "交谈" edges, matrix column order for exports, and a custom relationship lexicon (JSON). Exports go to `人物关系助手/导出/`.

## Language support

The interface is in Chinese, but relationship declarations are language-neutral: both `- father: [[John]]` and `- 母亲：[[陈敏]]` work. The built-in lexicon has 219 Chinese and 11 English terms, and you can add more with the JSON setting.

Reader mode was built for Chinese fiction, and now also picks up English names and simple English relationship sentences such as "John is Mary's father", "John's father is Michael" and "John is the father of Mary". It does not resolve pronouns, may split a full name from a given name, and does not extract ages from English prose — review every candidate before building the graph. Groups, hierarchy, age/timeline, consistency checks and Canvas output are language-neutral. Reader results are written to the fixed folder `人物关系助手/读者分析/<book>/`; that folder name is currently Chinese.

## Privacy

The plugin makes no network requests and collects no data. There is no telemetry and no account.

- Reader mode only reads the file you drop, and never writes back to it. Results are stored in your vault.
- Author mode writes to another note's frontmatter only when you run "Fill reverse relationships" or "Fill group leader/subordinate".
- Age and timeline checks are reminders; they never modify notes.

## License

MIT. See [LICENSE](./LICENSE).

---

## 中文说明

### 这是什么

解析人物笔记中的关系、团组与年龄时间轴，检查一致性，并生成 Obsidian 关系画布。面向小说作者梳理设定，也面向读者从小说文本中快速得到一张可编辑的关系图。

完全免费、开源（MIT）、本地运行。不联网、不收集数据、不需要账号。

### 内嵌关系图

在任意人物笔记里写：

````markdown
```character-graph
depth: 1
height: 360
```
````

关系图会直接渲染在笔记里，不用跳到画布。节点可以拖动，位置按人物记住；点节点打开对应笔记。重新生成 `.canvas` 时，你拖过的坐标也会保留。

### 功能

- **读者模式**：安装后选择「我是读者」，把 `.md` / `.txt` / `.docx` 小说拖入页面。插件在本地初筛人名与称呼关系，你可用人物选择键整组勾选，或逐条勾选、改名、改称呼、删除，再一键生成人物笔记和关系画布。原文只读取，不改动。
- **读者矩阵（人物 × 人物）**：交叉格直接写两人的关系词（丈夫/妻子→夫妻，父亲/儿子→父子，姐姐/弟弟→姐弟等），底色按亲疏分 5 级（越深越亲），点击任一格可高亮所有同一关系词的格子与涉及人物；初筛、勾选、改称呼都会即时刷新。
- **作者工作台**：`Ctrl + P` →「打开作者工作台」，18 个按钮完成插入关系、家庭团组、家族隶属、王府/部门、团组关系、出生年、事件、事件＋年龄，以及检查、补全、出图。
- **关系声明**：正文写 `- 母亲：[[陈敏]]`，或 frontmatter 写 `relations`，两种可混用。插件检查目标是否存在、是否单向、两端称呼是否冲突。
- **关系词表**：内置 219 条中文关系 + 11 条英文，覆盖亲属、师门、职场商务、服务日常、军警、门派宗教、网络平台与常见社会关系；设置里可用 JSON 自定义补充或覆盖，反向推断、一致性检查与读者模式抽句立刻生效。
- **团组与层级**：支持家庭团组、兄弟团组、一领导多下属、多家庭隶属大家族、团组间横向关系（如姻亲），自动生成团组名与嵌套画布框。
- **年龄与时间轴**：出生年、事件、事件年龄三者全部可选；年龄按事件逐年推算。「检查年龄与时间轴」只给提醒，不强制修改笔记。
- **画布输出**：关系画布与时间轴画布分别生成，连线带称呼并按关系类型着色。

### 安装

在 Obsidian 中：设置 → 第三方插件 → 浏览 → 搜索「Character Relation Helper」→ 安装并启用。

首次启用会弹出身份选择（读者 / 作者），之后可用命令「人物关系：重新选择读者/作者」切换。

### 快速开始

**作者**

1. 在设置里把「人物笔记文件夹」指向你写人物设定的文件夹（留空则扫描全库）。
2. 打开一篇人物笔记，写关系：

   ```markdown
   - 母亲：[[陈敏]]
   - 姐姐：[[陆瑶]]
   - 女儿：[[陆月]]
   ```

3. `Ctrl + P` →「检查一致性」，确认没有缺失、单向或称呼冲突。
4. `Ctrl + P` →「补全反向关系」，把反向称呼写进对方笔记。
5. `Ctrl + P` →「生成/刷新关系画布」，得到成品图。

完整语法见 [使用说明.md](./使用说明.md)。

**读者**

1. `Ctrl + P` →「打开读者页（拖入小说出图）」。
2. 把小说文件拖进载入区，等待本地初筛（候选按出现次数最多保留 20 人，其余人物及其关系不计入）。
3. 用「人物」表上方的**人物选择键**（全选 / 全不选 / 反选 / 只留高频前 10，或表头主控勾选框）先圈定要保留的人，再在人物表和关系表里逐条确认或修改；取消勾选会自动停用相关关系，重新勾选只恢复这些。
4. 看页面上方的**人物 × 人物矩阵**：行与列都是勾选保留的人物，交叉格写关系词；底色按亲疏分 5 级（5 级最亲 = 夫妻/父子/母女/兄弟姐妹/恋人 → 4 级 祖孙/叔侄/姑侄/姨甥 → 3 级 表亲/族亲/同族 → 2 级 师徒/朋友/主仆 → 1 级 交谈/认识/未归类），矩阵下方有图例。**点击任一有关系的格子**会高亮所有同一关系词的格子，并把涉及人物的表头加粗（例如点「贾政 × 贾宝玉 = 父子」，全部父子格亮起，贾政的儿子与相关人物都标出来）；再点同一格或点「取消高亮」恢复。初筛常只抽到「交谈」（全在最浅 1 级），在关系表里把称呼改成夫妻、父子等，矩阵会立刻更新。
5. 需要时启用「团组关系（可选）」，填两个团组名后点关系键（友好 / 协同 / 敌对 / 敌友交替 等，也支持自定义词）；默认关闭，不启用就完全不写团组。页面底部的「年龄与时间事件」是只读提醒，不需要处理。
6. 点「生成关系图」，结果存到 `人物关系助手/读者分析/书名/`，内含人物笔记与画布。启用了团组关系时，两个团组框之间还会画带称呼的连线（红=敌对、橙=敌友交替、绿=友好协同、青=同列/姻亲/包含、紫=自定义）；设置里「画布画团组关系连线」可关掉，关掉后只保留左上角的文本标注。

### 可选增强（读长文时）

这是**助读工具**，不是完整创作工作台：默认只有「一端对另一端的称呼」，装完即用。读长篇时若需要更细的四层信息，可按需启用；不写就完全回到原来的轻量模型。

- **时间**：关系可加 `since` / `until` / `cause`，年份或「第14回」都行。「检查一致性」会提醒时间倒置、起点早于出生年、按故事基准年是否生效（只提醒，不改笔记）。设置「画布切片年份 / 章节」填 `1998` 或 `第14回`，会另存 `…-1998年.canvas`，只画当时有效的关系；没标有效期的关系始终保留。
- **程度**：读者模式把关系出现次数写成 `intensity`，矩阵单元格与 `关系表.csv` 可带出；一条都没写时导出格式与旧版一致。
- **态势**：关系可加 `stance`（如 对立 / 协作）；开启「人物边按态势分色」后，用与团组连线相同的颜色区分。
- **称呼**：`address` 表记「谁在什么场合怎么称呼谁」——同一段师徒关系可以有三种叫法，却仍只是一条关系边。用「导出称呼表（CSV）」查看，检查一致性会列出并校验人物是否存在。
- **别称**：设置「别称映射」写 `{"贾宝玉": ["宝玉", "怡红公子"]}`，初筛时把叫法的出现次数并到主名，并让别称参与「交谈」共现判断（正文只写「宝玉」「凤姐」也能连到主名）。不改写原文，关系「依据」仍显示原句。
- **多重关系**：同一对人物写不同称呼会并存；一致性检查只要有一条反向声明匹配就通过，并提示「多重关系」。

```yaml
relations:
  - target: 南安郡王
    role: 对手
    since: 第14回
    cause: 路祭站位之争
    intensity: 3
    stance: 对立
address:
  - by: 北静王水溶
    to: 南安郡王
    term: 南安王爷
    context: 公开场合
```

这样「关系一条、称呼一格、时间一片」三者分离。关系变化历史、亲密度曲线、阵营状态与联网抽取都没做——那属于完整创作工作台，超出助读工具的定位。

### 和其他关系插件的区别

Obsidian 里已有几款人物关系/家谱插件，多数要求先把人物与关系手写进 frontmatter，然后用插件自己的视图把图渲染出来。这个插件的取舍不同：

| | 常见做法（Relations、Loreweaver、StoryLine 等） | Character Relation Helper |
|---|---|---|
| 数据从哪来 | 先手写关系字段 | 手写声明**或**直接拖入小说，本地初筛 |
| 图的产物 | 插件自绘视图，停用插件后图就看不到 | 以原生 `.canvas` 为主，也可在笔记里内嵌一张可拖动的小图；停用插件后 `.canvas` 仍在 |
| 中文称呼 | 关系类型是固定英文词，不推断反向 | 内置 219 条中文 + 11 条英文关系，按性别推断反向 |
| 一致性 | 多数只负责画图 | 检查缺失、单向、称呼冲突、团组层级，并按事件推算年龄 |
| 体量 | 完整写作工作台，或通用图谱工具 | 单文件、无依赖，装完即用 |

**适合**：想先把关系图快速搞出来、再决定要不要整理成人物笔记的人；读者用来理清一本小说的人物；作者用来核对称呼、团组与年龄。

**不适合**：需要章节/伏笔/大纲整套写作流的场景——那些用 StoryLine 更顺手；插件界面目前只有中文，读者模式对英文小说只做基础句式初筛，详见「语言支持」。

### 语言支持

界面目前只有中文。手写关系声明时中英文称呼都可用（如 `- father: [[John]]`）：内置 219 条中文 + 11 条英文关系，可在设置里用 JSON 补充英文词条。

读者模式的初筛本来面向中文小说，现在也能识别英文人名与基础英文句式（"John is Mary's father"、"John's father is Michael"、"John is the father of Mary"）。英文全名可能与名分成两条、不做指代消解、不抽英文年龄事件，请在结果表里手动合并核对。团组、层级、年龄时间轴、一致性检查与画布输出与语言无关。读者结果固定写入 `人物关系助手/读者分析/书名/`，该文件夹名目前仍是中文。

### 隐私与数据

- 插件完全在本地运行，**不发起任何网络请求**，不使用任何远程服务或 API。
- 不收集、不上传、不统计任何数据；没有客户端或服务端遥测。
- 不自动更新，不安装依赖。
- 读者模式只读取你主动拖入的文件，不写回原小说；生成结果存放在你自己的库内。
- 作者模式只在用户主动执行「补全反向关系」「补全团组上下级」时写入对方笔记的 frontmatter；其余操作生成或刷新库内文件。
- 年龄与时间事件相关检查仅为提醒，不会自动修改任何笔记。

### 许可与源码

MIT License，详见 [LICENSE](./LICENSE)。

仓库源码为公开代码，未混淆、未压缩隐藏。

### 支持

本项目免费提供，没有付费功能、没有捐赠入口，也不依赖任何付费服务。问题与建议请在 GitHub 仓库提交 Issue。
