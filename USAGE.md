# Character Relation Helper — Usage

Full syntax reference. The user interface is in Chinese; command names below are the ones shown in the palette, each with an English gloss.

## 1. Install and first run

1. Settings → Community plugins → Browse → search "Character Relation Helper" → Install → Enable.
.. On first run you are asked to pick **读者** (Reader) or **作者** (Author). Switch later with `人物关系：重新选择读者/作者`.
3. Set **人物笔记文件夹** (character folder) to the folder that holds your character notes. Leave it empty to scan the whole vault.

## .. Relationships

### Body syntax

```markdown
- 母亲：[[陈敏]]
- 姐姐：[[陆瑶]]
```

Read as "this person's term for that person": the note it is written in is the subject.

### Frontmatter

```yaml
---
gender: 男
relations:
  - target: 陈敏
    role: 母亲
    reverse: 儿子
    certainty: 确定
---
```

| Field | Meaning |
|---|---|
| `gender` | 男 / 女. Used to pick the reverse term. |
| `target` | File name of the other note, without `.md`. |
| `role` | What the other person is to you. |
| `reverse` | What you are to them. Optional; inferred when omitted. |
| `certainty` | 确定 / 存疑 / 待考. Defaults to 确定. |
| `since` / `until` | Optional validity: a year (`1998`, `1998年`) or a chapter (`第14回`). |
| `cause` | Optional free text: why the relationship started or changed. |
| `stance` | Optional posture (`对立`, `协作`…); used for edge colour when enabled. |
| `intensity` | Optional strength; reader mode writes the occurrence count here. |

Both syntaxes can be mixed. The plugin checks missing targets, one-way links and conflicting terms at the two ends. Different `role` values between the same pair coexist as multiple edges; the check passes if any reverse declaration matches.

What one person *calls* another is a separate, optional table — one relationship can have several terms:

```yaml
address:
  - by: 北静王水溶
    to: 南安郡王
    term: 南安王爷
    context: 公开场合
```

`address` is not part of the 230-term lexicon and never creates an edge. Export it with 人物关系：导出称呼表（CSV）.

## 3. Groups

A group is a collective unit — family, clan, company, department, guild, class. It answers "who is this crowd", not "how do two people relate".

### Syntax

```yaml
groups:
  - type: 家庭
    members: [陈敏, 陆明, 陆月]
  - type: 兄弟
    members: [陆瑶, 陆明]
```

```markdown
- 团组[家庭]：[[陈敏]]、[[陆明]]、[[陆月]]
```

### Auto-naming

| Type | Name |
|---|---|
| 家庭 (family) | father's surname + mother's surname + 家庭 (single surname if they match) |
| 家族 (clan) | senior member's surname + 氏家族 |
| 兄弟 / 姐弟 / 姐妹 | elder name + younger name + 兄弟团 / 姐弟团 / 姐妹团 |
| 部门 / 团队 with a leader | leader name + 部门 / 团队 |
| other | first two member names + 团组 |

Set `name:` in frontmatter to override.

### Hierarchy

```yaml
groups:
  - type: 部门
    name: 明远团队
    leader: 赵明远
    members: [赵明远, 钱进, 孙悦]
  - type: 家庭
    name: 赵家
    members: [赵明远, 何兰, 赵晓]
    parent: 赵氏家族
    links:
      - target: 钱家
        role: 姻亲
```

- `leader` — draws leader → member edges on the canvas.
- `parent` — nests this group inside a larger group; the larger group is created if it does not exist.
- `links` — relationships between groups, listed in the canvas note and drawn as a labelled, colour-coded edge between the two group frames when both exist (red = hostile, orange = shifting, green = friendly/cooperative, cyan = clan/affinity, purple = custom). If one group has no frame, the link stays in the note only. The "画布画团组关系连线" setting turns these edges off without removing the note.

Body equivalent:

```markdown
- 团组[部门]：领导 [[赵明远]]；成员 [[赵明远]]、[[钱进]]、[[孙悦]]
- 团组[家庭]：[[赵明远]]、[[何兰]]、[[赵晓]]；隶属 赵氏家族
- 团组关系：赵家 —姻亲→ 钱家
```

## 4. Ages and timeline

All three of birth year, events and event ages are optional.

```yaml
---
birth: 1975
ageMode: 周岁        # or 虚岁; defaults to the plugin setting
timeline:
  - year: 1998
    event: 入职公司
  - year: .005
    event: 赵晓出生
    note: 长子
    place: 医院
---
```

```markdown
- 出生：1975年
- 1998年：入职公司
- .005年：赵晓出生（30岁）
```

The plugin computes ages for any year, checks events that fall before the birth year, compares handwritten ages with computed ones, and warns about implausible kinship age gaps. **All of these are reminders — no note is ever modified.**

## 5. Commands

| Command | English | What it does |
|---|---|---|
| 人物关系：检查一致性 | Check consistency | Missing targets, one-way links, term conflicts, group issues |
| 人物关系：补全反向关系 | Fill reverse relationships | Writes the reverse term into the other note |
| 人物关系：生成/刷新关系画布 | Build relationship canvas | Generates the `.canvas` graph |
| 人物关系：在当前笔记插入关系声明模板 | Insert relations template | Inserts a `relations` skeleton |
| 人物关系：在当前笔记插入团组声明模板 | Insert groups template | Inserts a `groups` skeleton |
| 人物关系：补全团组上下级（领导→下属） | Fill leader → subordinate | Writes "下属" lines into the leader's note |
| 人物关系：检查年龄与时间轴 | Check ages and timeline | Reminders only |
| 人物关系：年龄速查（当前人物） | Age quick look | Ages for each event of the current note |
| 人物关系：按年份看所有人年龄 | Ages in a given year | Everyone's age for one year |
| 人物关系：生成/刷新时间轴画布 | Build timeline canvas | One node per year |
| 人物关系：在当前笔记插入年龄模板 | Insert age template | `birth` / `timeline` skeleton |
| 人物关系：打开速查侧栏 | Open quick view | Sidebar with relationships, groups, ages |
| 人物关系：打开作者工作台 | Open author workbench | 18 buttons for writing and checking |
| 人物关系：打开读者页（拖入小说出图） | Open reader page | Drag a novel in |
| 人物关系：重新选择读者/作者 | Switch role | Reader ↔ Author |
| 人物关系：导出关系图（SVG） | Export graph as SVG | Writes `人物关系助手/导出/人物关系图.svg` |
| 人物关系：导出关系表（CSV） | Export relations as CSV | Writes `人物关系助手/导出/关系表.csv` |
| 人物关系：复原自动布局 | Reset automatic layout | Clears dragged positions and rebuilds the canvas |
| 人物关系：导出关系矩阵（CSV） | Export matrix | One row per person, one column per relation type |
| 人物关系：导出称呼表（CSV） | Export address table | Writes `人物关系助手/导出/称呼表.csv` |

## 6. Relationship lexicon

The built-in lexicon has 219 Chinese and 11 English entries (230 in total). Add or override entries in Settings → 自定义关系词表 with a JSON object:

```json
{
  "师兄": ["师弟", "师妹"],
  "道侣": "道侣",
  "甲方": { "reverse": "乙方", "color": "." },
  "义父": { "男": "义子", "女": "义女" }
}
```

- String or array: possible reverse terms.
- `{"男": …, "女": …}`: reverse term depends on the gender of the person being described.
- `{"reverse": …, "color": "1"–"6"}`: also sets the canvas edge colour.

A malformed object is reported and the built-in lexicon stays in force.

## 7. Reader mode

1. Run `人物关系：打开读者页（拖入小说出图）`.
2. Drop a `.md`, `.txt` or `.docx` file, or click to pick one.
3. Review the candidate characters and relationships; rename, keep or delete each row. Above the character table there is a **character selector**: a header checkbox for select-all/none, plus buttons for select all, select none, invert selection, and "keep the 10 most frequent". It shows how many are selected. Unticking a character also disables its relationships (and re-ticking restores only those); relationships you unticked yourself are never restored. The matrix and the relationship dropdowns refresh immediately, and the dropdowns only list selected characters. The character table has a 性别 column (未定 / 男 / 女) that drives the matrix layout. The matrix above the table has two layouts, toggled by the 排版 buttons: **男女交叉** (the default when every kept character is labelled and both sexes are present) puts women on the vertical axis (rows, ♀) and men on the horizontal axis (columns, ♂) and shows only cross-sex relationships; same-gender or unlabelled relationships (父子, 兄弟, 姐妹, 师徒, 盟友 …) are summarised under the grid by term with their pairs. **完整方阵** is the full grid where rows and columns are all kept characters (by frequency). In either layout each crossing cell holds the relationship term between that pair. Two-way kinship terms are collapsed into one label — `丈夫 / 妻子` → 夫妻, `父亲 / 母亲 + 儿子 / 女儿` → 父子 / 父女 / 母子 / 母女, `哥哥 / 姐姐 + 弟弟 / 妹妹` → 兄弟 / 姐妹 / 姐弟 / 兄妹, `外祖母 + 外孙女` → 祖孙, `姑母 + 内侄女` → 姑侄, `表哥 + 表妹` → 表亲, `族叔 + 族侄` → 族亲, `堂兄 / 堂弟 / 堂姐 / 堂妹` → 堂亲, `师姐 / 师妹` → 同门, `盟友 / 同伴 / 战友` → 盟友, `道侣 / 伴侣` → 恋人, `领导 / 下属` → 上下级, `同事 / 搭档 / 合伙人` → 同事 — while unmatched terms (同族, 朋友, 单向称呼, 交谈) stay as written, joined by 「、」 if several. Blank = no relation extracted yet; `—` marks self (full square only); `—` = the person themself; hover a cell for both original wordings, the merged label and the closeness level. Cell shading encodes **closeness in 5 levels** (darker = closer): 5 = spouse, parent-child, siblings, lovers; 4 = grandparents-grandchild, uncle/aunt-nephew/niece, in-laws; 3 = cousins, clan kin, affinity; 2 = mentor, same-sect kin (同门), friend, master-servant, classmates/colleagues, allies (盟友), superior-subordinate (领导 / 下属 / 上司 / 老板 / 员工 / 助理 / 秘书) and same-rank ties; 1 = acquaintance / "交谈" and any unclassified term. If a pair holds several relations the closest level wins, and a 5-level legend sits below the matrix. Clicking a filled cell focuses that relation term: cells with the same term stay vivid while the rest fade, the headers of everyone involved are emphasised, and a bar lists them (click a 父子 cell to light up all father-son pairs and the people in them); click again or use the clear button to reset. Rule-based extraction on long novels often only yields "交谈" (all at level 1); rename the term in the relationship table and the matrix updates immediately. When extraction misses a relation altogether, pick both people in the **新增一条关系** bar above the relationship table, type the term, and click **新增关系** — the added row is tagged 手动添加 and duplicates, empty terms or the same person on both ends are rejected. Typical terms such as 领导 / 下属 collapse to 上下级 and 同事 / 搭档 / 合伙人 collapse to 同事, both shaded at level 2. This reader matrix is separate from the author-side "导出关系矩阵（CSV）" command, which stays one-row-per-person / one-column-per-relation-type.
4. Optional group relations: enable the **团组关系** section, type two group names, then click a relation key — 友好 (friendly), 协同 (cooperative), 敌对 (hostile), 敌友交替 (shifting between foe and ally), plus 交好 / 纠葛 / 同列 / 姻亲 / 同宗 / 包含 — or enter a custom term. Each added link can be kept, edited or deleted. Off by default; nothing group-related is written when off. Groups with at least two members are written to the first note's `groups` frontmatter; all links appear in the canvas group-relation note and, when both group frames exist, as colour-coded edges between them.
5. Click **Build graph**. Notes and a canvas are written to `人物关系助手/读者分析/<book>/`.

For a few popular long novels an offline **relationship pack** supplements extraction. Dropping 《大奉打更人》 (detected when 许七安, 魏渊 and 许新年 all appear) replaces the frequency-based candidate list with a curated 20-person cast — 许七安, 许平峰, 姬白晴, 许平志, 李茹, 许新年, 许玲月, 许铃音, 魏渊, 李妙真, 李灵素, 金莲, 阿苏罗, 楚元缜, 丽娜, 宋廷风, 慕南栀, 临安, 怀庆, 赵守 — and merges 61 relations compiled from Baidu Baike, Sogou Baike and QQ Reading character pages (Xu family ties, night-watchmen colleagues, the Tiandihui alliance clique, mentors, spouses and love interests). Rows are tagged 网络资料补充 in the evidence column and remain fully editable, untickable and deletable like any extracted row. The pack also carries genders for all 20 characters (11 men, 9 women), so the dropped book opens in the 男女交叉 layout: 9 women on the vertical axis, 11 men on the horizontal, 99 cells (30 filled), plus 28 same-gender pairs summarised below.

**Version 1.11.0 — the generic path becomes the default.** When a dropped book has no bundled pack and the preliminary extraction yields too few explicit relations (fewer than 5, or under a quarter of all rows), the import panel **opens automatically** and an **AI prompt for that book is pre-generated and displayed** in a read-only box; the top notice says plainly why the table is mostly 交谈 and spells out the three steps. Books with a pack, or with enough explicit relations, are untouched. **Pasting an AI answer into the textarea merges it automatically** (debounced 40 ms, as soon as one relation is recognised); **读剪贴板并合并** reads the clipboard in one click; **复制 AI 提示词** falls back to a hidden textarea + `execCommand('copy')` when `navigator.clipboard` is blocked. The parser now tolerates Markdown: **bold**, headings, `-` / numbered lists, `>` quotes, table triples (`| 许七安 | 师父 | 魏渊 |`), parenthetical relations (`**临安（许七安之妻）**`) and bold mini-biographies (`**许七安**：父 许平峰，母 姬白晴`), while skipping header/separator rows and stripping non-gender bracket notes like `许七安（主角）`. Extra local patterns: `A和B父子二人` / `A、B兄弟俩`, `A的胞妹，B`, `作为B的妻子，A`, `A有个女儿叫B` / `A育有一女B`, `A与自己的妻子B`, `老大A老二B`. Explicit relations now sort before 交谈. Benchmark: 《赘婿》 32 → 33 relations (4 → 5 explicit), 《红楼梦前八十回》 unchanged at 56 / 1. Tested by `测试_1110.js` (27/27) plus full regression. **1.11.1**: the prompt now carries the 20 names already extracted from the book and asks the AI to reuse them (and to fill their genders); import aligns variants such as `丁梅姐` → `丁梅` / `王白洁` → `白洁` via `alignImportName`, reports skipped rows explicitly instead of dropping them silently, and rejects the prompt text itself (it contains example triples) so examples cannot become fake relations. Tested by `测试_1111.js` (31/31). **1.11.2** (internal test): long-form tokenisation fragments such as `方的` / `方面` / `方向` / `段时间` / `如此` / `既然` / `曾见过` / `马车` / `高手` were added to `NAME_STOPWORDS`, so the 20-name list no longer fills with false names. Benchmark: 《赘婿》 33 → 37 relations (5 → 10 explicit), 《凡人修仙传》 15 → 12, 《百年孤独》 15 → 13, all other books unchanged. Guarded by `测试_1112.js` (12/12) plus an end-to-end import walk-through `内测_端到端_导入.js` (26/26).

**Version 1.10.0 — generic import for any novel, stronger extraction.** Below the toolbar on the reader page, the **导入关系资料（任意小说通用）** button opens an import panel that works for every book, packed or not. Paste relationship text from any source and click **解析并合并**: one triple per line (`A 称呼 B`, separated by spaces, commas, dashes, colons or arrows), a character list with optional gender in brackets (`人物：许七安（男）、临安（女）`) or `男性：…` / `女性：…` lines, a mini-biography (`许七安：父 许平峰，母 姬白晴，妻 临安（女），长子 许新年`), plain sentences (`许七安是许平峰的儿子。`, `临安嫁给了许七安。`, `许七安拜魏渊为师。`, `林黛玉的父亲是林如海。`), or JSON (`[{"from":"许七安","role":"父亲","to":"许平峰"}]` / `{"许七安":{"性别":"男","父亲":"许平峰","夫妻":["临安"]}}`). **填入示例** fills a tiny sample. **复制 AI 提示词** copies a prompt built for the current book that asks any AI (online search recommended) for a `人物：甲（男）… / 关系：甲 称呼 乙` answer; paste the reply back. Imported relations are tagged 导入资料, replace preliminary 交谈 rows for the same pair, add new people and fill in genders up to the 20-person cap (extra people and their relations are ignored once full, with a notice), re-infer unlabelled genders from the imported relations, and the matrix re-lays out automatically (all labelled + both sexes → 男女交叉).

Rule-based extraction itself was also improved (no pack required): automatic aliases for given names (林黛玉 → 黛玉, 薛宝钗 → 宝钗) and promotion of frequently used given names to standalone characters (宝玉, 袭人) without merging them into bogus "preposition + name" candidates (向宝玉 / 和袭人); classical patterns (A之子B, A乃B之X, A，B之X也), marriage patterns (A娶B, 纳B为妾, 许配, 成亲, 订婚, 拜堂, 结拜), mentorship and address patterns (拜B为师, 收B为徒, 称B为X), and role variants normalised to standard terms (长子 / 胞妹 / 夫人 / 恩师 …). Gender inference now checks every character of a given name and propagates through relations (父子, 母女, 姐弟, 兄妹, 夫妻, spouse terms), even when the other person falls outside the 20-person roster. Measured on the full 《红楼梦前八十回》 with packs disabled: 20 all-real names, a real relation 贾珍 —妻子→ 尤氏 from 「贾珍之妻尤氏」, and 17 of 20 genders filled (9 men, 8 women). Modern colloquial novels that narrate with pronouns still rarely yield kinship relations from rules alone — use the import panel for those.

Extraction is rule-based and local: Chinese names, capitalised English names (two-word full names included), a fixed set of sentence patterns in both languages ("A的X是B", "A是B的X", "A的X叫B", "A的X B", "A和B是夫妻/父子/同事…", "A娶了B", "A嫁给了B", "A，B的X，", plus the 1.10.0 patterns listed above, and "John is Mary's father"), and co-occurrence in dialogue sentences. Names must sit right next to the kinship word; no pronouns, no inference of unstated relationships, so prose that writes relations with 她 / 我 / 他 usually yields only 交谈 — edit the term, add the relation by hand, or use the import panel. Without a pack, genders are guessed from kinship wording (父亲 → male, 姐姐 → female, spouse terms also flip to the caller), given-name characters (湘 → female, 村 → male) and relation propagation (父子 / 母女 / 姐弟 / 兄妹 / 夫妻 / spouse terms); whatever cannot be inferred stays 未定, and every label can be changed in the 性别 column. English full names may be split across rows and English ages are not extracted. The candidate list is capped at **20 characters** by frequency; anyone beyond 20 and their relationships are left out ("Add character" also stops at 20). Every row is a candidate — review before exporting.

## 8. Embedding a graph

````markdown
```character-graph
depth: 1
height: 360
```
````

- `depth` — hops from the current note (default 1, or `all`).
- `height` — pixel height.

Drag nodes to rearrange; positions are remembered per character. Click a node to open that note. Rebuilding the `.canvas` keeps the positions you dragged.

## 9. Data and privacy

Everything runs locally. No network requests, no telemetry, no account. Reader mode only reads the file you drop. Author mode writes to another note's frontmatter only when you run "Fill reverse relationships" or "Fill leader → subordinate". Age and timeline checks never modify notes.

## 10. Language support

The interface is in Chinese, but relationship declarations are language-neutral. Both Chinese and English terms work:

```markdown
- father: [[John]]
- 母亲：[[陈敏]]
```

The built-in lexicon has 219 Chinese and 11 English terms (`father`, `mother`, `son`, `daughter`, `boss`, `employee`, `leader`, `subordinate`, `colleague`, `friend`, `enemy`). Add more English terms with the JSON setting, e.g. `{"husband": "wife"}`. Reverse inference, consistency checks and Canvas output work the same way for both.

Reader mode was designed for Chinese fiction, and also does a basic pass over English text: it collects capitalised names (including two-word names like `John Smith`) and three sentence shapes — `John is Mary's father`, `John's father is Michael`, `John is the father of Mary`. It does not resolve pronouns, may split a full name and a given name into two candidates, and does not extract ages from English prose. Review and edit every row before building the graph.

Groups, hierarchy, birth years, events, age checks and Canvas output are language-neutral as long as you use the documented note syntax. Reader results are written to the fixed Chinese-named folder `人物关系助手/读者分析/<book>/`.

## 11. Optional depth for long reads

This is a reading aid, not a full writing workbench. By default a relationship is just one person's term for another. Four optional layers can be added without changing that model:

- **Time.** `since` / `until` / `cause` on a relation. Consistency check warns about an inverted range, a start year before the character's birth year, and (with 故事基准年 set) relations not yet active or already over. Reminders only — notes are never edited. **画布切片年份 / 章节** set to `1998` or `第14回` writes a separate `…-1998年.canvas` / `…-第14回.canvas` containing only relations valid at that point; relations without a validity range are always kept.
- **Weight.** Reader mode writes occurrence counts as `intensity`; the matrix cells and `关系表.csv` show them. With no such field the CSV columns are unchanged.
- **Sign.** `stance` on a relation plus **人物边按态势分色** colours person edges with the same palette as group-link edges (red = hostile, orange = shifting, green = cooperative, cyan = lineage, purple = other).
- **Address.** The `address` table above. One edge, many terms.

**别称映射（可选）** takes a JSON object such as `{"贾宝玉": ["宝玉", "怡红公子"]}` and merges short names into the main one during reader extraction. Aliases also take part in the "交谈" (conversation) co-occurrence check, so a main name that rarely appears in the text still links up through its short forms. The original text is not rewritten, so the "依据" column still quotes the source sentence.

Multiple relation types between the same pair are kept as separate edges, and the consistency check reports them as info rather than a term conflict. Relationship history curves, faction states and network-based extraction are deliberately out of scope.
