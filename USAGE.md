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
3. Review the candidate characters and relationships; rename, keep or delete each row. Above the character table there is a **character selector**: a header checkbox for select-all/none, plus buttons for select all, select none, invert selection, and "keep the 10 most frequent". It shows how many are selected. Unticking a character also disables its relationships (and re-ticking restores only those); relationships you unticked yourself are never restored. The matrix and the relationship dropdowns refresh immediately, and the dropdowns only list selected characters. The matrix above the table is a **person × person grid**: rows and columns are the kept characters (by frequency), and each crossing cell holds the relationship term between that pair. Two-way kinship terms are collapsed into one label — `丈夫 / 妻子` → 夫妻, `父亲 / 母亲 + 儿子 / 女儿` → 父子 / 父女 / 母子 / 母女, `哥哥 / 姐姐 + 弟弟 / 妹妹` → 兄弟 / 姐妹 / 姐弟 / 兄妹, `外祖母 + 外孙女` → 祖孙, `姑母 + 内侄女` → 姑侄, `表哥 + 表妹` → 表亲, `族叔 + 族侄` → 族亲 — while unmatched terms (同族, 朋友, 单向称呼, 交谈) stay as written, joined by 「、」 if several. Blank = no relation extracted yet; `—` = the person themself; hover a cell for both original wordings, the merged label and the closeness level. Cell shading encodes **closeness in 5 levels** (darker = closer): 5 = spouse, parent-child, siblings, lovers; 4 = grandparents-grandchild, uncle/aunt-nephew/niece, in-laws; 3 = cousins, clan kin, affinity; 2 = mentor, friend, master-servant, classmates/colleagues; 1 = acquaintance / "交谈" and any unclassified term. If a pair holds several relations the closest level wins, and a 5-level legend sits below the matrix. Clicking a filled cell focuses that relation term: cells with the same term stay vivid while the rest fade, the headers of everyone involved are emphasised, and a bar lists them (click a 父子 cell to light up all father-son pairs and the people in them); click again or use the clear button to reset. Rule-based extraction on long novels often only yields "交谈" (all at level 1); rename the term in the relationship table and the matrix updates immediately. This reader matrix is separate from the author-side "导出关系矩阵（CSV）" command, which stays one-row-per-person / one-column-per-relation-type.
4. Optional group relations: enable the **团组关系** section, type two group names, then click a relation key — 友好 (friendly), 协同 (cooperative), 敌对 (hostile), 敌友交替 (shifting between foe and ally), plus 交好 / 纠葛 / 同列 / 姻亲 / 同宗 / 包含 — or enter a custom term. Each added link can be kept, edited or deleted. Off by default; nothing group-related is written when off. Groups with at least two members are written to the first note's `groups` frontmatter; all links appear in the canvas group-relation note and, when both group frames exist, as colour-coded edges between them.
5. Click **Build graph**. Notes and a canvas are written to `人物关系助手/读者分析/<book>/`.

Extraction is rule-based and local: Chinese names, capitalised English names (two-word full names included), a fixed set of sentence patterns in both languages ("A的称呼是B", "John is Mary's father"), and co-occurrence in dialogue sentences. No pronouns, no inference of unstated relationships. English full names may be split across rows and English ages are not extracted. The candidate list is capped at **20 characters** by frequency; anyone beyond 20 and their relationships are left out ("Add character" also stops at 20). Every row is a candidate — review before exporting.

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
