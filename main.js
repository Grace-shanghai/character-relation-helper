'use strict';

const obsidian = require('obsidian');

// 内置关系词表：角色 → 反向称呼。
// 值是数组：反向可能是这几个之一（用于检查两端称呼是否冲突）。
// 值是 {男,女}：反向称呼取决于写这条声明的人（也就是对方笔记里被反向描述的那个人）的性别。
const BUILTIN_RELATIONS = {
  // —— 直系与旁系亲属 ——
  父亲: { 男: '儿子', 女: '女儿' },
  爸爸: { 男: '儿子', 女: '女儿' },
  爹: { 男: '儿子', 女: '女儿' },
  母亲: { 男: '儿子', 女: '女儿' },
  妈妈: { 男: '儿子', 女: '女儿' },
  娘: { 男: '儿子', 女: '女儿' },
  儿子: { 男: '父亲', 女: '母亲' },
  女儿: { 男: '父亲', 女: '母亲' },
  哥哥: { 男: '弟弟', 女: '妹妹' },
  弟弟: { 男: '哥哥', 女: '姐姐' },
  姐姐: { 男: '弟弟', 女: '妹妹' },
  妹妹: { 男: '哥哥', 女: '姐姐' },
  祖父: { 男: '孙子', 女: '孙女' },
  爷爷: { 男: '孙子', 女: '孙女' },
  祖母: { 男: '孙子', 女: '孙女' },
  奶奶: { 男: '孙子', 女: '孙女' },
  外祖父: { 男: '外孙', 女: '外孙女' },
  外公: { 男: '外孙', 女: '外孙女' },
  外祖母: { 男: '外孙', 女: '外孙女' },
  外婆: { 男: '外孙', 女: '外孙女' },
  孙子: { 男: '祖父', 女: '祖母' },
  孙女: { 男: '祖父', 女: '祖母' },
  外孙: { 男: '外祖父', 女: '外祖母' },
  外孙女: { 男: '外祖父', 女: '外祖母' },
  伯父: { 男: '侄子', 女: '侄女' },
  伯伯: { 男: '侄子', 女: '侄女' },
  叔叔: { 男: '侄子', 女: '侄女' },
  姑母: { 男: '侄子', 女: '侄女' },
  姑妈: { 男: '侄子', 女: '侄女' },
  舅舅: { 男: '外甥', 女: '外甥女' },
  舅父: { 男: '外甥', 女: '外甥女' },
  姨妈: { 男: '外甥', 女: '外甥女' },
  姨母: { 男: '外甥', 女: '外甥女' },
  侄子: ['伯父', '叔叔', '姑母'],
  侄女: ['伯父', '叔叔', '姑母'],
  外甥: ['舅舅', '姨妈'],
  外甥女: ['舅舅', '姨妈'],
  堂哥: { 男: '堂弟', 女: '堂妹' },
  堂弟: { 男: '堂哥', 女: '堂姐' },
  堂姐: { 男: '堂弟', 女: '堂妹' },
  堂妹: { 男: '堂哥', 女: '堂姐' },
  表哥: { 男: '表弟', 女: '表妹' },
  表弟: { 男: '表哥', 女: '表姐' },
  表姐: { 男: '表弟', 女: '表妹' },
  表妹: { 男: '表哥', 女: '表姐' },
  丈夫: { 女: '妻子' },
  妻子: { 男: '丈夫' },
  老公: { 女: '老婆' },
  老婆: { 男: '老公' },
  未婚夫: { 女: '未婚妻' },
  未婚妻: { 男: '未婚夫' },
  男友: { 女: '女友' },
  女友: { 男: '男友' },
  公公: { 女: '儿媳', 男: '女婿' },
  婆婆: { 女: '儿媳', 男: '女婿' },
  岳父: { 男: '女婿', 女: '儿媳' },
  岳母: { 男: '女婿', 女: '儿媳' },
  儿媳: { 男: '公公', 女: '婆婆' },
  媳妇: { 男: '公公', 女: '婆婆' },
  女婿: { 男: '岳父', 女: '岳母' },
  继父: { 男: '继子', 女: '继女' },
  继母: { 男: '继子', 女: '继女' },
  继子: { 男: '继父', 女: '继母' },
  继女: { 男: '继父', 女: '继母' },
  养父: { 男: '养子', 女: '养女' },
  养母: { 男: '养子', 女: '养女' },
  养子: { 男: '养父', 女: '养母' },
  养女: { 男: '养父', 女: '养母' },
  干爹: { 男: '干儿子', 女: '干女儿' },
  干妈: { 男: '干儿子', 女: '干女儿' },
  干儿子: { 男: '干爹', 女: '干妈' },
  干女儿: { 男: '干爹', 女: '干妈' },

  // —— 师门与校园 ——
  师父: ['徒弟', '弟子'],
  师傅: ['徒弟'],
  徒弟: ['师父', '师傅'],
  弟子: ['师父', '掌门'],
  师兄: { 男: '师弟', 女: '师妹' },
  师弟: { 男: '师兄', 女: '师姐' },
  师姐: { 男: '师弟', 女: '师妹' },
  师妹: { 男: '师兄', 女: '师姐' },
  掌门: ['弟子'],
  老师: ['学生'],
  教师: ['学生'],
  教授: ['学生'],
  班主任: ['学生'],
  导师: ['学生', '研究生'],
  学生: ['老师', '导师'],
  研究生: ['导师'],
  教练: ['学员'],
  学员: ['教练'],
  同学: ['同学'],
  校友: ['校友'],
  室友: ['室友'],
  同桌: ['同桌'],

  // —— 职场与商务 ——
  领导: ['下属'],
  上司: ['下属'],
  上级: ['下级', '下属'],
  老板: ['员工'],
  主管: ['下属'],
  经理: ['下属'],
  总监: ['下属'],
  董事长: ['员工'],
  总经理: ['员工'],
  组长: ['组员'],
  队长: ['队员'],
  下属: ['领导', '上司'],
  下级: ['上级'],
  员工: ['老板', '领导'],
  职员: ['领导'],
  助理: ['领导', '上司'],
  秘书: ['领导', '上司'],
  组员: ['组长'],
  队员: ['队长'],
  同事: ['同事'],
  搭档: ['搭档'],
  合伙人: ['合伙人'],
  股东: ['股东'],
  合作方: ['合作方'],
  合作伙伴: ['合作伙伴'],
  盟友: ['盟友'],
  竞争对手: ['竞争对手'],
  竞争者: ['竞争者'],
  客户: ['供应商'],
  甲方: ['乙方'],
  乙方: ['甲方'],
  供应商: ['客户'],
  承包商: ['发包方'],
  发包方: ['承包商'],
  代理商: ['品牌方'],
  品牌方: ['代理商'],
  面试官: ['候选人'],
  候选人: ['面试官'],
  经纪人: ['艺人'],
  艺人: ['经纪人'],

  // —— 服务与日常 ——
  医生: ['病人', '患者'],
  大夫: ['病人', '患者'],
  护士: ['病人', '患者'],
  病人: ['医生', '大夫'],
  患者: ['医生'],
  律师: ['委托人', '当事人'],
  委托人: ['律师'],
  当事人: ['律师'],
  会计: ['客户'],
  中介: ['客户'],
  房东: ['租客', '房客'],
  租客: ['房东'],
  房客: ['房东'],
  司机: ['乘客'],
  乘客: ['司机'],
  代驾: ['车主'],
  车主: ['代驾'],
  服务员: ['顾客'],
  顾客: ['商家', '服务员'],
  商家: ['顾客'],
  卖家: ['买家'],
  买家: ['卖家'],
  店长: ['店员'],
  店员: ['店长'],
  导游: ['游客'],
  游客: ['导游'],
  快递员: ['收件人'],
  收件人: ['快递员'],
  债主: ['债务人'],
  债务人: ['债主'],
  债权人: ['债务人'],
  借款人: ['出借人'],
  出借人: ['借款人'],

  // —— 军警与组织 ——
  长官: ['部下', '士兵'],
  部下: ['长官'],
  士兵: ['长官', '指挥官'],
  指挥官: ['士兵'],

  // —— 门派、江湖与宗教 ——
  帮主: ['帮众'],
  帮众: ['帮主'],
  盟主: ['成员'],
  长老: ['弟子'],
  方丈: ['僧人', '弟子'],
  僧人: ['方丈'],
  牧师: ['信徒'],
  信徒: ['牧师'],
  神父: ['信徒'],

  // —— 网络与平台 ——
  主播: ['粉丝', '观众'],
  粉丝: ['主播', '博主', 'UP主', '偶像'],
  博主: ['粉丝'],
  UP主: ['粉丝'],
  偶像: ['粉丝'],
  群主: ['群成员'],
  群成员: ['群主'],
  管理员: ['用户'],
  版主: ['用户'],
  作者: ['读者'],
  读者: ['作者'],
  网友: ['网友'],
  笔友: ['笔友'],

  // —— 社会关系 ——
  朋友: ['朋友'],
  好友: ['好友'],
  闺蜜: ['闺蜜'],
  知己: ['知己'],
  哥们: ['哥们'],
  姐妹: ['姐妹'],
  兄弟: ['兄弟'],
  邻居: ['邻居'],
  街坊: ['街坊'],
  同乡: ['同乡'],
  老乡: ['老乡'],
  战友: ['战友'],
  队友: ['队友'],
  病友: ['病友'],
  狱友: ['狱友'],
  恋人: ['恋人'],
  情侣: ['情侣'],
  伴侣: ['伴侣'],
  对手: ['对手'],
  敌人: ['敌人'],
  仇人: ['仇人'],
  死对头: ['死对头'],
  监护人: ['被监护人'],
  被监护人: ['监护人'],
  继承人: ['被继承人'],
  被继承人: ['继承人'],

  // —— 英文 ——
  boss: ['employee'],
  employee: ['boss'],
  leader: ['subordinate'],
  subordinate: ['leader'],
  colleague: ['colleague'],
  friend: ['friend'],
  enemy: ['enemy'],
  father: { 男: 'son', 女: 'daughter' },
  mother: { 男: 'son', 女: 'daughter' },
  son: { 男: 'father', 女: 'mother' },
  daughter: { 男: 'father', 女: 'mother' }
};

const GENDER_HINTS = {
  父亲: '男', 爸爸: '男', 爹: '男', 祖父: '男', 爷爷: '男', 外祖父: '男', 外公: '男',
  哥哥: '男', 兄: '男', 弟弟: '男', 儿子: '男', 丈夫: '男', 孙子: '男', 外孙: '男',
  伯父: '男', 伯伯: '男', 叔叔: '男', 舅舅: '男', 舅父: '男', 公公: '男', 岳父: '男',
  女婿: '男', 侄子: '男', 外甥: '男', 师兄: '男', 师弟: '男', 男友: '男', 未婚夫: '男',
  老公: '男', 干爹: '男', 养父: '男', 继父: '男', 干儿子: '男', 养子: '男', 继子: '男',
  母亲: '女', 妈妈: '女', 娘: '女', 祖母: '女', 奶奶: '女', 外祖母: '女', 外婆: '女',
  姐姐: '女', 姐: '女', 妹妹: '女', 女儿: '女', 妻子: '女', 孙女: '女', 外孙女: '女',
  姑母: '女', 姑妈: '女', 姨母: '女', 姨妈: '女', 婆婆: '女', 岳母: '女', 儿媳: '女', 媳妇: '女',
  侄女: '女', 外甥女: '女', 师姐: '女', 师妹: '女', 女友: '女', 未婚妻: '女',
  老婆: '女', 干妈: '女', 养母: '女', 继母: '女', 干女儿: '女', 养女: '女', 继女: '女'
};

const COMPOUND_SURNAMES = [
  '欧阳', '司马', '上官', '诸葛', '东方', '独孤', '南宫', '万俟', '闻人', '夏侯',
  '尉迟', '公羊', '赫连', '澹台', '皇甫', '宗政', '濮阳', '公冶', '太叔', '申屠',
  '公孙', '慕容', '仲孙', '钟离', '长孙', '宇文', '司徒', '鲜于', '司空', '闾丘',
  '子车', '亓官', '司寇', '巫马', '公西', '颛孙', '壤驷', '公良', '漆雕', '乐正',
  '宰父', '谷梁', '拓跋', '夹谷', '轩辕', '令狐', '段干', '百里', '呼延', '东郭'
];

const RE_GROUP_A = /^\s*[-*]\s*团组[\[【(（]([^\]】\)）]{1,12})[\]】\)）]\s*[：:]\s*(.+)$/;
const RE_GROUP_B = /^\s*[-*]\s*([^：:\n\[\]]{1,8}(?:团组|小组|团队))[：:]\s*(.+)$/;

const VIEW_TYPE = 'character-relation-view';
const AUTHOR_VIEW_TYPE = 'character-author-view';
const READER_VIEW_TYPE = 'character-reader-view';

const SINGLE_SURNAMES = '王李张刘陈杨黄赵周吴徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤';
const NAME_STOPWORDS = new Set(['金陵', '贾府', '王府', '中国', '时间', '世界', '事情', '方法', '后来', '主要', '什么', '怎么', '因为', '所以', '但是', '如果', '小说', '作者', '读者', '故事', '人物', '关系', '问题', '结果', '文件', '目录', '章节', '里面', '已经', '先生', '太太', '小姐', '丫鬟', '经理', '太太']);
// 姓氏字开头的高频常用词：规则式初筛会把它们当成人名（于是/周围/许多/何况…）。
// 这一批是《红楼梦》《百年孤独》实测里冒出来的，再加常见同型词。
for (const w of [
  '何况', '何处', '何人', '何时', '何必', '何等', '如何', '于是', '周围', '许多', '任何',
  '高兴', '黎明', '金鱼', '戴着', '向他', '向她', '马上', '马路', '金额', '林中', '雷同',
  '白色', '白天', '石头', '万分', '严重', '夏日', '江湖', '范本', '钟声', '陆地', '陆续',
  '叶子', '丁香', '于是', '向来', '向往', '向前', '向后', '金子', '金家', '雷声', '毛线',
  '汪洋', '丁点', '叶子', '花子', '片子', '句子', '步子', '方才', '方才', '于是'
]) NAME_STOPWORDS.add(w);

// 初筛的收尾字：两个字的人名后面常常紧跟这些字，会被贪婪正则吞成三个字。
// 「强收尾」几乎不可能出现在中文人名末尾，单个变体也要并回两字；
// 「弱收尾」可能是人名用字，只有同一个前缀出现多种收尾时才并。
const NAME_TAIL_STRONG = new Set('的了着是们吗呢吧啊呀'.split(''));
const NAME_TAIL_WEAK = new Set('说道笑十在和有没不很太更最又便却也只还都就与把被让给向从到'.split(''));
// 「顾叔叔」「王爷爷」这种称呼后缀，不是人名。
const NAME_TAIL_TITLES = /(叔|爷|伯|姨|舅|婶|婆|公|哥|姐|弟|妹|儿)\1$/;

// 英文初筛：首字母大写的词不一定是人名，先用停用词表挡掉句首常见词与头衔。
const EN_NAME_STOPWORDS = new Set([
  'The', 'And', 'But', 'For', 'Not', 'You', 'His', 'Her', 'She', 'They', 'There', 'Their', 'Them',
  'Then', 'When', 'What', 'Where', 'Which', 'While', 'With', 'This', 'That', 'These', 'Those',
  'From', 'Into', 'After', 'Before', 'Because', 'However', 'Although', 'Chapter', 'Page', 'Book',
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
  'January', 'February', 'March', 'April', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
  'Mr', 'Mrs', 'Ms', 'Miss', 'Sir', 'Lord', 'Lady', 'Doctor', 'Professor', 'Captain', 'Mister',
  'Yes', 'No', 'Oh', 'Well', 'Now', 'Soon', 'Later', 'Once', 'Again', 'Still', 'Even', 'Just', 'Only',
  'Over', 'Under', 'About', 'Between', 'During', 'Without', 'Within', 'Him', 'Hers', 'Ours', 'Its',
  'Was', 'Were', 'Had', 'Has', 'Have', 'Did', 'Does', 'Could', 'Would', 'Should', 'Will', 'Can', 'May', 'Must',
  'Said', 'Told', 'Asked', 'Replied', 'Answered', 'Looked', 'Seemed', 'Became', 'Knew', 'Thought',
  'Wanted', 'Came', 'Went', 'Took', 'Gave', 'Made', 'Felt', 'Left', 'Right', 'One', 'Two'
]);


const ACTION_META = {
  relation: '插入关系声明',
  group: '插入团组（家庭）',
  family: '插入家族隶属',
  mansion: '插入王府 / 部门',
  groupLink: '插入团组关系',
  birth: '插入出生年（可选）',
  event: '插入事件（可选）',
  eventAge: '插入事件＋年龄（可选）',
  ageTemplate: '插入完整年龄模板',
  check: '检查一致性',
  checkAge: '检查年龄与时间轴',
  reverse: '补全反向关系',
  leader: '补全团组上下级',
  ageQuick: '年龄速查（当前人物）',
  year: '按年份看年龄',
  view: '打开关系速查侧栏',
  canvas: '生成关系画布',
  timeline: '生成时间轴画布'
};

const BODY_TEMPLATES = {
  relation: '- 关系称呼：[[对方姓名]]',
  group: '- 团组[家庭]：[[父亲姓名]]、[[母亲姓名]]、[[孩子姓名]]',
  family: '- 团组[家庭]：[[父亲姓名]]、[[母亲姓名]]；隶属 家族名',
  mansion: '- 团组[王府]：领导 [[王爷姓名]]；成员 [[长史姓名]]、[[其他成员]]',
  groupLink: '- 团组关系：甲组 —姻亲→ 乙组',
  birth: '- 出生：1980年',
  event: '- 2005年：在这里写事件',
  eventAge: '- 2005年：在这里写事件（25岁）'
};

const DEFAULT_SETTINGS = {
  role: '',
  readerFolder: '人物关系助手/读者分析',
  folder: '小说人物关系示例',
  canvasPath: '小说人物关系示例/人物关系.canvas',
  parseBody: true,
  colorByRole: true,
  showGroups: true,
  showGroupLinkEdges: true,
  ageMode: '周岁',
  storyYear: 0,
  canvasSliceYear: 0,
  colorByStance: false,
  aliasesJson: '',
  showAgeOnCanvas: false,
  timelineCanvasPath: '',
  relationsJson: '',
  graphPositions: {},
  talkMin: 2,
  matrixColumns: ''
};

// 读者可选的团组关系键：前四个是常用态势，后面是知识库里已在用的措辞。
// 只是按钮候选，不限制填写——读者可用自定义框写任何词。
const GROUP_LINK_TERMS = ['友好', '协同', '敌对', '敌友交替', '交好', '纠葛', '同列', '姻亲', '同宗', '包含'];
// 读者初筛与人物表最多保留的人数：其余人物不进入名单、关系、笔记与画布。
const READER_MAX_PEOPLE = 20;

// 团组关系在画布上的分色。Obsidian Canvas 的边只有 color 与 label，没有虚线/线型字段，
// 因此用预设颜色区分态势（1 红、2 橙、4 绿、5 青、6 紫），并在文本标注里加态势标记。
// 自定义词也按语义归类，不需要先加进 GROUP_LINK_TERMS。
function groupLinkTone(role) {
  const r = norm(role);
  if (/敌对|对立|纠葛|冲突|争夺|仇|不和|宿怨|对抗/.test(r)) return { color: '1', mark: '对立' };
  if (/敌友交替|亦敌亦友|反复|摇摆|时友时敌/.test(r)) return { color: '2', mark: '摇摆' };
  if (/友好|协同|交好|同盟|结盟|合作|联手/.test(r)) return { color: '4', mark: '协作' };
  if (/同列|同宗|姻亲|包含|同源|隶属|从属/.test(r)) return { color: '5', mark: '谱系' };
  return { color: '6', mark: '其他' };
}

function norm(s) {
  return String(s == null ? '' : s).trim().replace(/[\[\]]/g, '');
}

// Obsidian 建议：所有用户输入的路径都要过 normalizePath，
// 否则 Windows 反斜杠、首尾斜杠会让 inScope / exists 静默失效。
function safePath(p) {
  const s = String(p == null ? '' : p).trim();
  if (!s) return '';
  try {
    return obsidian.normalizePath(s);
  } catch (e) {
    return s.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  }
}

// 人物名要落成笔记文件名，先替掉文件系统不接受的字符。
function safeFileName(name) {
  return String(name == null ? '' : name)
    .replace(/[\\/:*?"<>|#^\[\]]/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
}

// 中文小说 txt 有相当一部分是 GBK/GB18030。先按 UTF-8 解，出现替换字符再换编码。
// .docx 走 zip 解析：只取 word/document.xml，不引第三方库。
async function inflateRawBytes(bytes) {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch (e) {
    return null;
  }
}

function docxXmlToText(xml) {
  return xml
    .replace(/<w:tab[^>]*\/>/g, '\t')
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

async function extractDocxText(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 66000); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return null;
  const count = dv.getUint16(eocd + 10, true);
  const cdOffset = dv.getUint32(eocd + 16, true);
  let p = cdOffset;
  for (let i = 0; i < count; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const compSize = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const extraLen = dv.getUint16(p + 30, true);
    const commentLen = dv.getUint16(p + 32, true);
    const localOff = dv.getUint32(p + 42, true);
    const name = new TextDecoder('utf-8').decode(bytes.subarray(p + 46, p + 46 + nameLen));
    if (name === 'word/document.xml') {
      const lNameLen = dv.getUint16(localOff + 26, true);
      const lExtraLen = dv.getUint16(localOff + 28, true);
      const start = localOff + 30 + lNameLen + lExtraLen;
      const data = bytes.subarray(start, start + compSize);
      const xmlBytes = method === 8 ? await inflateRawBytes(data) : data;
      if (!xmlBytes) return null;
      return docxXmlToText(new TextDecoder('utf-8').decode(xmlBytes));
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

async function decodeFileText(file) {
  const name = String(file && file.name ? file.name : '').toLowerCase();
  try {
    if (name.endsWith('.docx')) {
      const text = await extractDocxText(new Uint8Array(await file.arrayBuffer()));
      if (!text) throw new Error('DOCX_PARSE_FAILED');
      return text;
    }
    if (name.endsWith('.doc')) throw new Error('DOC_LEGACY');
    if (typeof file.text === 'function' && typeof file.arrayBuffer !== 'function') {
      return await file.text();
    }
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const utf8 = new TextDecoder('utf-8').decode(bytes);
    if (!utf8.includes('\uFFFD')) return utf8;
    for (const enc of ['gb18030', 'gbk', 'big5']) {
      try {
        const decoded = new TextDecoder(enc).decode(bytes);
        if (decoded && !decoded.includes('\uFFFD')) return decoded;
      } catch (e) { /* 该环境不支持这个编码，继续试下一个 */ }
    }
    return utf8;
  } catch (e) {
    if (e && (e.message === 'DOCX_PARSE_FAILED' || e.message === 'DOC_LEGACY')) throw e;
    return file.text();
  }
}

function toYear(v) {
  if (v == null || v === '') return null;
  const m = String(v).match(/-?\d{1,4}/);
  return m ? Number(m[0]) : null;
}

// 关系的可选时间点：数字年份（1998 / 1998年）与章节（第14回 / 第3章）都可比较。
// 两者不混比；无法解析的词只作文字显示，不参与时间过滤。
function timePoint(v) {
  const s = norm(v);
  if (!s) return null;
  const ch = s.match(/第\s*(\d+)\s*[回章节卷]/);
  if (ch) return { kind: 'chapter', n: Number(ch[1]), text: s };
  const y = s.match(/(-?\d{1,4})\s*年?/);
  if (y) return { kind: 'year', n: Number(y[1]), text: s };
  return { kind: 'text', n: null, text: s };
}

// 画布切片：没写 since/until 的关系一律保留（不知道何时有效，不该凭空丢）。
function timeVisible(rel, point) {
  if (!point || point.kind === 'text') return true;
  const a = timePoint(rel.since);
  const b = timePoint(rel.until);
  if (a && a.kind === point.kind && a.n > point.n) return false;
  if (b && b.kind === point.kind && b.n < point.n) return false;
  return true;
}

function ageAt(birth, year, mode) {
  if (!birth || !year) return null;
  return year - birth + (mode === '虚岁' ? 1 : 0);
}

function surname(name) {
  const n = norm(name);
  for (const s of COMPOUND_SURNAMES) if (n.startsWith(s)) return s;
  return n.slice(0, 1);
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 关系矩阵的列归并规则：导出与读者页预览共用。
const MATRIX_GROUPS = [
  { name: '父母', roles: ['父亲', '母亲', '爸爸', '妈妈'] },
  { name: '子女', roles: ['儿子', '女儿', '养子', '养女', '继子', '继女'] },
  { name: '兄弟姐妹', roles: ['哥哥', '弟弟', '姐姐', '妹妹', '兄', '弟', '姐', '妹'] }
];
const MATRIX_SHORT = {
  父亲: '父', 爸爸: '父', 母亲: '母', 妈妈: '母',
  儿子: '子', 养子: '子', 继子: '子', 女儿: '女', 养女: '女', 继女: '女',
  哥哥: '兄', 兄: '兄', 弟弟: '弟', 弟: '弟', 姐姐: '姐', 姐: '姐', 妹妹: '妹', 妹: '妹'
};
function matrixColumnOf(role) {
  const hit = MATRIX_GROUPS.find((g) => g.roles.includes(role));
  return hit ? hit.name : role;
}
function matrixLabel(target, role) {
  const short = MATRIX_SHORT[role];
  return short ? target + '（' + short + '）' : target;
}

// 读者页「人物 × 人物」矩阵的交叉格用词：把一对人物的双向称呼合成一个关系词，
// 如 丈夫 + 妻子 → 夫妻，父亲 + 儿子 → 父子，姐姐 + 弟弟 → 姐弟；归不了的保留原词。
function pairTermOf(roles) {
  const set = new Set(roles || []);
  const has = (...xs) => xs.some((x) => set.has(x));
  if (has('丈夫', '妻子', '夫君', '夫人', '相公', '娘子', '老公', '老婆')) return '夫妻';
  const father = has('父亲', '爸爸');
  const mother = has('母亲', '妈妈');
  const son = has('儿子', '养子', '继子');
  const daughter = has('女儿', '养女', '继女');
  if (father && son) return '父子';
  if (father && daughter) return '父女';
  if (mother && son) return '母子';
  if (mother && daughter) return '母女';
  const elderBro = has('哥哥', '兄');
  const youngerBro = has('弟弟', '弟');
  const elderSis = has('姐姐', '姊', '姐');
  const youngerSis = has('妹妹', '妹');
  if (elderSis && youngerBro) return '姐弟';
  if (elderBro && youngerSis) return '兄妹';
  if (elderBro && youngerBro) return '兄弟';
  if (elderSis && youngerSis) return '姐妹';
  if (has('祖父', '祖母', '外祖父', '外祖母', '爷爷', '奶奶', '外公', '外婆') && has('孙子', '孙女', '外孙', '外孙女')) return '祖孙';
  if (has('姑母', '姑妈', '姑姑', '姑丈') && has('侄子', '侄女', '内侄', '内侄女', '侄')) return '姑侄';
  if (has('姨母', '姨妈', '姨丈', '姨父') && has('外甥', '外甥女', '甥女', '甥')) return '姨甥';
  if (has('舅父', '舅舅', '舅母', '舅妈') && has('外甥', '外甥女', '甥女', '甥')) return '舅甥';
  if (has('伯父', '叔父', '叔叔', '大伯', '叔伯') && has('侄子', '侄女', '侄')) return '叔侄';
  if (has('族叔', '族伯', '族侄', '族兄', '族弟', '族姐', '族妹', '族祖', '族孙')) return '族亲';
  if (has('表哥', '表姐', '表弟', '表妹', '表兄', '表嫂', '表侄', '表姐')) return '表亲';
  if (has('师父', '师傅', '老师', '导师', '徒弟', '学生', '弟子')) return '师徒';
  if (has('主人', '主子', '丫鬟', '丫头', '小厮', '仆人', '奴才', '婢女', '家丁', '管家')) return '主仆';
  if (has('恋人', '情人', '情侣', '未婚夫', '未婚妻', '相好')) return '恋人';
  if (has('朋友', '好友', '友人', '至交', '知己')) return '朋友';
  const uniq = [];
  for (const r of roles || []) if (r && !uniq.includes(r)) uniq.push(r);
  return uniq.join('/');
}

// 读者页矩阵的「亲疏 5 级」：5 最深 = 最亲，1 最浅 = 弱联系；未归类的词按 1 级。
// 一格有多种关系时取最亲的那一级（如 夫妻 + 交谈 → 5 级）。
const INTIMACY_LEVELS = {
  5: ['夫妻', '未婚夫妻', '父子', '父女', '母子', '母女', '兄弟', '姐妹', '姐弟', '兄妹', '恋人', '双胞胎',
    '丈夫', '妻子', '夫君', '夫人', '相公', '娘子', '老公', '老婆', '未婚夫', '未婚妻', '情侣', '情人', '相好',
    '父亲', '爸爸', '母亲', '妈妈', '儿子', '养子', '继子', '女儿', '养女', '继女',
    '哥哥', '兄', '弟弟', '弟', '姐姐', '姊', '姐', '妹妹', '妹'],
  4: ['祖孙', '叔侄', '姑侄', '姨甥', '舅甥', '婆媳', '妯娌', '姑嫂', '叔嫂', '连襟', '养亲', '继亲',
    '祖父', '祖母', '外祖父', '外祖母', '爷爷', '奶奶', '外公', '外婆', '孙子', '孙女', '外孙', '外孙女',
    '叔父', '叔叔', '大伯', '伯父', '叔伯', '侄子', '侄女', '侄', '内侄', '内侄女',
    '姑母', '姑妈', '姑姑', '姑丈', '姨母', '姨妈', '姨丈', '姨父', '舅父', '舅舅', '舅母', '舅妈',
    '外甥', '外甥女', '甥女', '甥', '婆婆', '公公', '儿媳', '媳妇', '嫂子', '嫂'],
  3: ['表亲', '族亲', '同族', '姻亲', '亲家',
    '表哥', '表姐', '表弟', '表妹', '表兄', '表嫂', '表侄', '族叔', '族伯', '族侄', '族兄', '族弟', '族姐', '族妹', '族祖', '族孙'],
  2: ['师徒', '朋友', '主仆', '同窗', '同学', '同僚', '邻居', '上下级', '雇佣', '主客',
    '师父', '师傅', '老师', '导师', '徒弟', '学生', '弟子', '好友', '友人', '至交', '知己',
    '主人', '主子', '丫鬟', '丫头', '小厮', '仆人', '奴才', '婢女', '家丁', '管家'],
  1: ['交谈', '认识', '同乡', '同列', '同门', '有一面之缘']
};
const INTIMACY_HINTS = {
  5: '5 级 · 最亲：夫妻、父子、父女、母子、母女、兄弟、姐妹、姐弟、兄妹、恋人',
  4: '4 级 · 近亲：祖孙、叔侄、姑侄、姨甥、舅甥、婆媳、妯娌',
  3: '3 级 · 远亲 / 姻亲：表亲、族亲、同族、姻亲、亲家',
  2: '2 级 · 社会纽带：师徒、朋友、主仆、同学、同僚',
  1: '1 级 · 弱联系：交谈、认识、同乡、同列（以及未归类的词）'
};
function intimacyLevelOf(term, roles) {
  const parts = String(term || '').split(/[\/、]/).map((x) => x.trim()).filter(Boolean);
  const list = parts.concat((roles || []).map((x) => String(x).trim()).filter(Boolean));
  let best = 0;
  for (let lv = 5; lv >= 1; lv--) {
    const set = INTIMACY_LEVELS[lv];
    if (list.some((x) => set.includes(x))) { best = lv; break; }
  }
  return best || 1;
}

// 读者模式的关系句式直接从词表里生成，自定义词表加的角色也能被抽出来。
function buildRolePattern(relations) {
  const roles = Object.keys(relations || {})
    .filter((r) => r.length >= 2 && /[\u4e00-\u9fa5]/.test(r))
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  return roles.length ? roles.join('|') : '父亲|母亲';
}

// 中文句式只认中文称呼；英文句式单独从词表里取拉丁字母词条。
function englishRolePattern(relations) {
  const roles = Object.keys(relations || {})
    .filter((r) => /^[A-Za-z][A-Za-z -]{1,24}$/.test(r) && !EN_NAME_STOPWORDS.has(r))
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  return roles.length ? roles.join('|') : 'father|mother|son|daughter|friend|boss';
}

function roleColor(role) {
  if (/夫|妻|恋|爱|情|婚|伴侣|男友|女友/.test(role)) return '1';
  if (/兄|弟|姐|妹|哥|嫂|姐夫|妹夫/.test(role)) return '6';
  if (/领导|下属|上级|下级|老板|员工|同事|搭档|伙伴|合作|老师|学生|教练|学员|上司|主管|经理|总监|董事|客户|甲方|乙方|供应商|商家|卖家|买家|面试|候选|导师|教授|班主任|组员|队员|队长|股东|合伙人|艺人|经纪人/.test(role)) return '2';
  if (/父|母|祖|孙|儿|女|叔|伯|姑|舅|姨|侄|甥|婿|媳|婆|岳|干爹|干妈|养父|养母|继父|继母/.test(role)) return '5';
  return '3';
}

function groupColor(type) {
  if (/家庭|家/.test(type)) return '5';
  if (/兄弟|姐弟|姐妹|兄妹|手足/.test(type)) return '6';
  if (/同事|团队|项目|职场/.test(type)) return '2';
  return '4';
}

class RelationHelper extends obsidian.Plugin {
  async onload() {
    await this.loadSettings();
    this.buildRelations();
    // 库内容一变就丢掉 collect 缓存，避免用户「插入模板 → 立刻检查」看到旧结果。
    const invalidate = () => { this._collectCache = null; };
    if (this.app.vault && this.app.vault.on) {
      this.registerEvent(this.app.vault.on('modify', invalidate));
      this.registerEvent(this.app.vault.on('create', invalidate));
      this.registerEvent(this.app.vault.on('delete', invalidate));
      this.registerEvent(this.app.vault.on('rename', invalidate));
    }
    this.addCommand({
      id: 'check-relations',
      name: '人物关系：检查一致性',
      callback: () => this.checkConsistency()
    });
    this.addCommand({
      id: 'fill-reverse',
      name: '人物关系：补全反向关系',
      callback: () => this.fillReverse()
    });
    this.addCommand({
      id: 'build-canvas',
      name: '人物关系：生成/刷新关系画布',
      callback: () => this.buildCanvas()
    });
    this.addCommand({
      id: 'insert-template',
      name: '人物关系：在当前笔记插入关系声明模板',
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || f.extension !== 'md') return false;
        if (!checking) this.insertTemplate(f);
        return true;
      }
    });
    this.addCommand({
      id: 'insert-group-template',
      name: '人物关系：在当前笔记插入团组声明模板',
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || f.extension !== 'md') return false;
        if (!checking) this.insertGroupTemplate(f);
        return true;
      }
    });
    this.addCommand({
      id: 'fill-leader',
      name: '人物关系：补全团组上下级（领导→下属）',
      callback: () => this.fillLeaderRelations()
    });
    this.addCommand({
      id: 'check-age',
      name: '人物关系：检查年龄与时间轴',
      callback: () => this.checkAge()
    });
    this.addCommand({
      id: 'age-quick',
      name: '人物关系：年龄速查（当前人物）',
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || f.extension !== 'md') return false;
        if (!checking) this.showAgeQuick(f);
        return true;
      }
    });
    this.addCommand({
      id: 'age-by-year',
      name: '人物关系：按年份看所有人年龄',
      callback: () => this.askYear()
    });
    this.addCommand({
      id: 'build-timeline',
      name: '人物关系：生成/刷新时间轴画布',
      callback: () => this.buildTimelineCanvas()
    });
    this.addCommand({
      id: 'insert-age-template',
      name: '人物关系：在当前笔记插入年龄模板',
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || f.extension !== 'md') return false;
        if (!checking) this.insertAgeTemplate(f);
        return true;
      }
    });
    this.registerView(VIEW_TYPE, (leaf) => new RelationView(leaf, this));
    this.registerView(AUTHOR_VIEW_TYPE, (leaf) => new AuthorView(leaf, this));
    this.registerView(READER_VIEW_TYPE, (leaf) => new ReaderView(leaf, this));
    this.registerMarkdownCodeBlockProcessor('character-actions', (source, el) => {
      el.addClass('character-actions');
      el.createEl('div', { cls: 'ca-title', text: '人物助手 · 点击按钮插入到当前笔记' });
      const requested = source.split(/\s+/).map((s) => s.trim()).filter(Boolean);
      let keys = requested.filter((k) => ACTION_META[k]);
      if (!keys.length) keys = ['relation', 'group', 'birth', 'event', 'eventAge', 'check', 'canvas'];
      const row = el.createEl('div', { cls: 'ca-row' });
      for (const key of keys) {
        const btn = row.createEl('button', { cls: 'ca-btn', text: ACTION_META[key] });
        btn.addEventListener('click', () => this.runAction(key));
      }
    });
    this.registerMarkdownCodeBlockProcessor('character-graph', async (source, el, ctx) => {
      el.addClass('character-graph');
      await this.renderInlineGraph(el, source, ctx);
    });
    this.addCommand({
      id: 'open-view',
      name: '人物关系：打开速查侧栏',
      callback: () => this.activateView()
    });
    this.addCommand({
      id: 'open-author',
      name: '人物关系：打开作者工作台',
      callback: () => { this.setRole('作者'); this.activateAuthorView(); }
    });
    this.addCommand({
      id: 'open-reader',
      name: '人物关系：打开读者页（拖入小说出图）',
      callback: () => { this.setRole('读者'); this.activateReaderView(); }
    });
    this.addCommand({
      id: 'choose-role',
      name: '人物关系：重新选择读者/作者',
      callback: () => this.openRoleModal()
    });
    this.addCommand({
      id: 'export-svg',
      name: '人物关系：导出关系图（SVG）',
      callback: () => this.exportGraphSvg()
    });
    this.addCommand({
      id: 'export-csv',
      name: '人物关系：导出关系表（CSV）',
      callback: () => this.exportRelationsCsv()
    });
    this.addCommand({
      id: 'export-matrix',
      name: '人物关系：导出关系矩阵（CSV）',
      callback: () => this.exportRelationMatrixCsv()
    });
    this.addCommand({
      id: 'export-address',
      name: '人物关系：导出称呼表（CSV）',
      callback: () => this.exportAddressCsv()
    });
    this.addCommand({
      id: 'reset-layout',
      name: '人物关系：复原自动布局',
      callback: () => this.resetLayout()
    });
    // 侧边栏常驻图标：关掉页面后也能一键唤回（命令面板要打字，很多人找不到）。
    this.addRibbonIcon('network', '人物关系助手', () => {
      if (this.settings.role === '读者') this.activateReaderView();
      else if (this.settings.role === '作者') this.activateAuthorView();
      else this.openRoleModal();
    });
    this.addSettingTab(new RelationSettingTab(this.app, this));
    const firstRun = () => setTimeout(() => {
      if (!this.settings.role) this.openRoleModal();
    }, 800);
    if (this.app.workspace.onLayoutReady) this.app.workspace.onLayoutReady(firstRun);
    else firstRun();
  }

  onunload() {
    // 卸载时收掉自定义视图，避免禁用插件后残留空白面板。
    for (const type of [VIEW_TYPE, AUTHOR_VIEW_TYPE, READER_VIEW_TYPE]) {
      try { this.app.workspace.detachLeavesOfType(type); } catch (e) { /* 视图可能已关闭 */ }
    }
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    for (const key of ['folder', 'canvasPath', 'readerFolder', 'timelineCanvasPath']) {
      this.settings[key] = safePath(this.settings[key]);
    }
  }

  async saveSettings() {
    this._collectCache = null;
    await this.saveData(this.settings);
  }

  inScope(file) {
    const folder = safePath(this.settings.folder);
    if (!folder) return true;
    return file.path === folder || file.path.startsWith(folder + '/');
  }

  allFiles() {
    return this.app.vault.getMarkdownFiles().filter((f) => this.inScope(f));
  }

  parseFrontmatter(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = cache && cache.frontmatter;
    const out = [];
    if (fm && Array.isArray(fm.relations)) {
      for (const r of fm.relations) {
        if (!r || typeof r !== 'object') continue;
        const target = norm(r.target || r.人物 || r.name);
        const role = norm(r.role || r.关系 || r.称呼);
        if (!target || !role) continue;
        out.push({
          target,
          role,
          reverse: norm(r.reverse || r.反向),
          certainty: norm(r.certainty || r.确认度) || '确定',
          // 以下 5 个都是可选增强：不写就完全回到原来的「称呼 + 反向」模型。
          since: norm(r.since || r.起始 || r.开始),
          until: norm(r.until || r.终止 || r.结束),
          cause: norm(r.cause || r.缘由 || r.原因),
          stance: norm(r.stance || r.态势 || r.立场),
          intensity: norm(r.intensity || r.weight || r.程度 || r.强度)
        });
      }
    }
    return out;
  }

  parseBody(file, content) {
    if (!this.settings.parseBody) return [];
    const out = [];
    const lines = content.split(/\r?\n/);
    const reA = /^\s*[-*]\s*([^：:\n\[\]]{1,20})[：:]\s*\[\[([^\]]+)\]\]/;
    const reB = /^\s*[-*]\s*\[\[([^\]]+)\]\]\s*[：:]\s*([^：:\n\[\]]{1,20})/;
    for (const line of lines) {
      if (RE_GROUP_A.test(line) || RE_GROUP_B.test(line)) continue;
      let m = line.match(reA);
      if (m) {
        out.push({ target: norm(m[2]), role: norm(m[1]), reverse: '', certainty: '确定', source: 'body' });
        continue;
      }
      m = line.match(reB);
      if (m) {
        out.push({ target: norm(m[1]), role: norm(m[2]), reverse: '', certainty: '确定', source: 'body' });
      }
    }
    return out;
  }

  // 称呼表：称呼属于「一端 × 情境」，不属于一对人物；与 230 条关系词表互不干涉。
  // 同一段师徒关系可以有三种叫法，却只应有一条关系边。
  parseAddress(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = cache && cache.frontmatter;
    const out = [];
    if (!fm || !Array.isArray(fm.address)) return out;
    for (const a of fm.address) {
      if (!a || typeof a !== 'object') continue;
      const by = norm(a.by || a.称呼方 || a.谁);
      const to = norm(a.to || a.对象 || a.被称呼方);
      const term = norm(a.term || a.称呼 || a.叫法);
      const context = norm(a.context || a.情境 || a.场合);
      if (by && to && term) out.push({ by, to, term, context, owner: file.basename });
    }
    return out;
  }

  parseGroupsFrontmatter(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = cache && cache.frontmatter;
    const out = [];
    if (fm && Array.isArray(fm.groups)) {
      for (const g of fm.groups) {
        if (!g || typeof g !== 'object') continue;
        const type = norm(g.type || g.类型) || '团组';
        let members = g.members || g.成员 || [];
        if (typeof members === 'string') members = members.split(/[、,，]\s*/);
        members = members.map(norm).filter(Boolean);
        if (members.length < 2) continue;
        const leader = norm(g.leader || g.领导);
        const parent = norm(g.parent || g.上级 || g.隶属);
        const links = [];
        if (Array.isArray(g.links)) {
          for (const l of g.links) {
            if (!l || typeof l !== 'object') continue;
            const target = norm(l.target || l.目标 || l.组);
            const role = norm(l.role || l.关系 || l.称呼);
            if (target && role) links.push({ target, role });
          }
        }
        out.push({ type, members, name: norm(g.name || g.名称), leader, parent, links, source: 'frontmatter' });
      }
    }
    return out;
  }

  parseGroupsBody(content) {
    if (!this.settings.parseBody) return [];
    const out = [];
    for (const line of content.split(/\r?\n/)) {
      let m = line.match(RE_GROUP_A);
      let type, rest;
      if (m) { type = norm(m[1]); rest = m[2]; }
      else {
        m = line.match(RE_GROUP_B);
        if (!m) continue;
        type = norm(m[1]); rest = m[2];
      }
      let leader = '';
      const lm = rest.match(/领导[：:]?\s*\[\[([^\]]+)\]\]/);
      if (lm) {
        leader = norm(lm[1]);
        rest = rest.replace(lm[0], '');
      }
      let parent = '';
      const pm = rest.match(/(?:隶属|上级|属于)\s*([^\s，,；;：:]{1,20})/);
      if (pm) {
        parent = norm(pm[1]);
        rest = rest.replace(pm[0], '');
      }
      const members = [];
      const re = /\[\[([^\]]+)\]\]/g;
      let mm;
      while ((mm = re.exec(rest)) !== null) members.push(norm(mm[1]));
      if (!members.length) {
        for (const p of rest.split(/[、,，]\s*/)) {
          const n = norm(p);
          if (n) members.push(n);
        }
      }
      if (leader && !members.includes(leader)) members.unshift(leader);
      if (members.length < 2) continue;
      out.push({ type, members, name: '', leader, parent, links: [], source: 'body' });
    }
    return out;
  }

  parseGroupLinks(records) {
    if (!this.settings.parseBody) return [];
    const out = [];
    const seen = new Set();
    const reLink = /^\s*[-*]\s*(?:团组关系|家族关系)[：:]\s*([^\s，,：:→—]{1,20})\s*[—\-~至到]*\s*([^，,：:→—\s]{1,12})\s*[→>]\s*([^\s，,。；;：:]{1,20})/;
    for (const rec of records) {
      for (const line of rec.content.split(/\r?\n/)) {
        const m = line.match(reLink);
        if (!m) continue;
        const item = { from: norm(m[1]), role: norm(m[2]), to: norm(m[3]), source: rec.file.basename };
        const key = `${item.from}|${item.role}|${item.to}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(item);
      }
      for (const g of this.parseGroupsFrontmatter(rec.file)) {
        for (const l of g.links) {
          const item = { from: g.name, role: l.role, to: l.target, source: rec.file.basename };
          const key = `${item.from}|${item.role}|${item.to}`;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push(item);
        }
      }
    }
    return out;
  }

  parseAge(file, content) {
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = (cache && cache.frontmatter) || {};
    const rawBirth = fm.birth != null ? fm.birth : (fm.出生年 != null ? fm.出生年 : fm.birthYear);
    let birth = toYear(rawBirth);
    const mode = norm(fm.ageMode || fm.年龄算法) || this.settings.ageMode || '周岁';
    const events = [];
    const seen = new Set();
    const addEvent = (year, event, age, note, place, source) => {
      const name = norm(event);
      if (!year || !name) return;
      const key = year + '|' + name;
      if (seen.has(key)) return;
      seen.add(key);
      events.push({ year, event: name, age: toYear(age), note: norm(note), place: norm(place), source });
    };
    if (Array.isArray(fm.timeline)) {
      for (const t of fm.timeline) {
        if (!t || typeof t !== 'object') continue;
        addEvent(
          toYear(t.year != null ? t.year : (t.年份 != null ? t.年份 : t.at)),
          t.event != null ? t.event : (t.事件 != null ? t.事件 : (t.name || t.名称)),
          t.age != null ? t.age : t.年龄,
          t.note || t.备注,
          t.place || t.地点,
          'frontmatter'
        );
      }
    }
    if (this.settings.parseBody) {
      for (const line of content.split(/\r?\n/)) {
        let m = line.match(/^\s*[-*]\s*(?:出生|生年)[：:]\s*(\d{3,4})\s*年?/);
        if (m) {
          if (!birth) birth = Number(m[1]);
          continue;
        }
        m = line.match(/^\s*[-*]\s*(?:事件|事典)[\[【(（](\d{3,4})[\]】\)）]\s*[：:]\s*(.+)$/);
        if (!m) m = line.match(/^\s*[-*]\s*(\d{3,4})\s*年?\s*[：:]\s*(.+)$/);
        if (!m) continue;
        const year = Number(m[1]);
        let rest = String(m[2]).trim();
        let age = null;
        const am = rest.match(/[（(]\s*(\d{1,3})\s*岁\s*[）)]/);
        if (am) {
          age = Number(am[1]);
          rest = rest.replace(am[0], '').trim();
        }
        addEvent(year, rest, age, '', '', 'body');
      }
    }
    events.sort((a, b) => a.year - b.year);
    let inferredBirth = false;
    if (!birth) {
      const withAge = events.find((e) => e.age != null);
      if (withAge) {
        birth = withAge.year - withAge.age + (mode === '虚岁' ? 1 : 0);
        inferredBirth = true;
      }
    }
    return { birth, inferredBirth, mode, events };
  }

  ageOfRecord(rec, year) {
    if (!rec || !rec.age || !rec.age.birth) return null;
    const y = year || this.settings.storyYear || (rec.age.events.length ? rec.age.events[rec.age.events.length - 1].year : null);
    return ageAt(rec.age.birth, y, rec.age.mode);
  }

  inferGenders(records) {
    const map = new Map();
    for (const rec of records) if (rec.gender) map.set(rec.file.basename, rec.gender);
    for (const rec of records) {
      for (const rel of rec.rels) {
        const g = GENDER_HINTS[rel.role];
        if (g && !map.has(rel.target)) map.set(rel.target, g);
      }
    }
    return map;
  }

  autoGroupName(group, records, genders) {
    const members = group.members.map(norm);
    const called = (who) => {
      const out = [];
      for (const rec of records) {
        for (const r of rec.rels) if (r.target === who) out.push(r.role);
      }
      return out;
    };
    const type = group.type || '';
    // 家族要排在家庭前面：/家庭|家/ 会先命中「家族」，导致家族命名分支永远走不到。
    if (/家族|氏族|宗族|族/.test(type)) {
      const anchors = members.filter((m) => called(m).some((r) => /^(父亲|母亲|祖父|祖母)$/.test(r)));
      const head = anchors[0] || members[0] || '';
      return head ? surname(head) + '氏家族' : '家族';
    }
    if (/家庭|家/.test(type)) {
      const father = members.find((m) => called(m).some((r) => /^(父亲|爸爸|爹)$/.test(r)));
      const mother = members.find((m) => called(m).some((r) => /^(母亲|妈妈|娘)$/.test(r)));
      const f = father || members.find((m) => genders.get(m) === '男');
      // 母亲必须是「被叫母亲」或「父亲声明的妻子」，不能随便拿任何一个女性成员顶替，
      // 否则 父亲+女儿 会被命名成「顾顾家庭」。
      const spouse = f
        ? members.find((m) => m !== f && records.some((rec) => rec.file.basename === f
          && rec.rels.some((r) => r.target === m && /^(妻子|夫人|老婆|内人)$/.test(r.role))))
        : null;
      const mo = mother || spouse;
      if (f && mo && f !== mo) return surname(f) + surname(mo) + '家庭';
      if (f || mo) return surname(f || mo) + '家庭';
      const surnames = Array.from(new Set(members.map(surname).filter(Boolean)));
      if (surnames.length === 1) return surnames[0] + '家庭';
      return surnames.slice(0, 2).join('') + '家庭';
    }
    if (/兄弟|姐弟|姐妹|兄妹|手足/.test(type)) {
      const elder = members.find((m) => called(m).some((r) => /^(哥哥|姐姐|兄|姐)$/.test(r)));
      const younger = members.find((m) => called(m).some((r) => /^(弟弟|妹妹|弟|妹)$/.test(r)));
      const e = elder || members[0];
      const y = younger || members.find((m) => m !== e);
      if (!e || !y || e === y) return members.slice(0, 2).join('') + '团组';
      const er = called(e).find((r) => /^(哥哥|姐姐)$/.test(r)) || (genders.get(e) === '女' ? '姐姐' : '哥哥');
      const yr = called(y).find((r) => /^(弟弟|妹妹)$/.test(r)) || (genders.get(y) === '女' ? '妹妹' : '弟弟');
      let suffix;
      if (er === '哥哥' && yr === '弟弟') suffix = '兄弟团';
      else if (er === '姐姐' && yr === '弟弟') suffix = '姐弟团';
      else if (er === '姐姐' && yr === '妹妹') suffix = '姐妹团';
      else suffix = '兄妹团';
      return e + y + suffix;
    }
    if (/部门|团队|小组|项目组/.test(type) && group.leader) {
      return group.leader + (/部门/.test(type) ? '部门' : '团队');
    }
    if (/同事|团队|项目|职场/.test(type)) {
      return members.slice(0, 2).join('') + '工作组';
    }
    return members.slice(0, 2).join('') + '团组';
  }

  async collect() {
    const scopeKey = safePath(this.settings.folder) + '|' + (this.settings.parseBody ? '1' : '0');
    const now = Date.now();
    if (this._collectCache && this._collectCache.key === scopeKey && now - this._collectCache.at < 2000) {
      return this._collectCache.data;
    }
    const files = this.allFiles();
    const nameToFile = new Map();
    for (const f of files) nameToFile.set(f.basename, f);
    const records = [];
    for (const file of files) {
      const content = await this.app.vault.cachedRead(file);
      const list = this.parseFrontmatter(file).concat(this.parseBody(file, content));
      const seen = new Set();
      const uniq = [];
      for (const r of list) {
        const key = r.role + '>' + r.target;
        if (seen.has(key)) continue;
        seen.add(key);
        r.source = r.source || 'frontmatter';
        uniq.push(r);
      }
      const fm = (this.app.metadataCache.getFileCache(file) || {}).frontmatter || {};
      records.push({
        file,
        content,
        gender: norm(fm.gender || fm.性别),
        age: this.parseAge(file, content),
        rels: uniq
      });
    }
    const genders = this.inferGenders(records);
    const groups = [];
    const groupSeen = new Map();
    for (const rec of records) {
      const declared = this.parseGroupsFrontmatter(rec.file).concat(this.parseGroupsBody(rec.content));
      for (const g of declared) {
        g.owner = rec.file.basename;
        g.name = g.name || this.autoGroupName(g, records, genders);
        const key = g.name + '|' + g.members.slice().sort().join('|');
        const existing = groupSeen.get(key);
        if (existing) {
          // 同一个团组可能既在 frontmatter 又写在正文里：合并附加信息，别整条丢掉，
          // 否则带 parent 的那条被丢掉后「大家族」框就生成不出来。
          if (!existing.parent && g.parent) existing.parent = g.parent;
          if (!existing.leader && g.leader) existing.leader = g.leader;
          for (const l of g.links) {
            if (!existing.links.some((x) => x.role === l.role && x.target === l.target)) existing.links.push(l);
          }
          if (existing.source !== g.source) existing.source = 'mixed';
          continue;
        }
        groupSeen.set(key, g);
        groups.push(g);
      }
    }
    const groupLinks = this.parseGroupLinks(records);
    const groupsByName = new Map();
    for (const g of groups) groupsByName.set(g.name, g);
    const linkSeen = new Set();
    for (const g of groups) {
      for (const l of g.links) linkSeen.add(`${g.name}|${l.role}|${l.target}`);
    }
    for (const l of groupLinks) {
      const from = groupsByName.get(l.from);
      if (!from) continue;
      const key = `${from.name}|${l.role}|${l.to}`;
      if (linkSeen.has(key)) continue;
      linkSeen.add(key);
      from.links.push({ target: l.to, role: l.role });
    }
    for (const g of groups.slice()) {
      if (!g.parent) continue;
      if (!groupsByName.has(g.parent)) {
        const parentGroup = {
          type: '家族', name: g.parent, members: [],
          leader: '', parent: '', links: [], source: 'derived'
        };
        groups.push(parentGroup);
        groupsByName.set(g.parent, parentGroup);
      }
      const parent = groupsByName.get(g.parent);
      for (const m of g.members) if (!parent.members.includes(m)) parent.members.push(m);
      g.parentName = g.parent;
    }
    const addresses = [];
    for (const rec of records) addresses.push(...this.parseAddress(rec.file));
    const result = { records, groups, groupLinks, genders, nameToFile, addresses };
    this._collectCache = { key: scopeKey, at: Date.now(), data: result };
    return result;
  }

  // 词表 = 内置 + 用户自定义（同名键覆盖）。解析失败时整体退回内置，避免半个词表生效。
  buildRelations() {
    const merged = Object.assign({}, BUILTIN_RELATIONS);
    const colors = {};
    const raw = String(this.settings.relationsJson || '').trim();
    let error = null;
    if (raw) {
      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        error = '关系词表 JSON 解析失败：' + e.message;
      }
      if (error) {
        // 解析失败：保留内置词表，错误信息交给调用方提示
      } else if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
        error = '关系词表必须是一个 JSON 对象，例如 {"师兄": ["师弟", "师妹"]}';
      } else {
        const toList = (v) => (Array.isArray(v) ? v : [v]).map(norm).filter(Boolean);
        for (const role of Object.keys(parsed)) {
          const key = norm(role);
          if (!key) continue;
          const value = parsed[role];
          if (typeof value === 'string' || Array.isArray(value)) {
            const list = toList(value);
            if (list.length) merged[key] = list;
          } else if (value && typeof value === 'object') {
            if (value.男 || value.女) {
              const g = {};
              if (value.男) g.男 = norm(value.男);
              if (value.女) g.女 = norm(value.女);
              if (Object.keys(g).length) merged[key] = g;
            } else if (value.reverse != null) {
              const list = toList(value.reverse);
              if (list.length) merged[key] = list;
              if (value.color != null) colors[key] = String(value.color);
            }
          }
        }
      }
    }
    this.relations = merged;
    this.relationColors = colors;
    this.rolePattern = buildRolePattern(merged);
    this.lexiconError = error;
    return error;
  }

  reverseCandidates(role, gender) {
    const map = this.relations || BUILTIN_RELATIONS;
    const v = map[role];
    if (!v) return [];
    if (Array.isArray(v)) return v.slice();
    const vals = Object.keys(v).map((k) => v[k]);
    return Array.from(new Set(gender && v[gender] ? [v[gender]] : vals));
  }

  // 读者模式的反向称呼：从当前词表反查（内置 229 条 + 用户自定义），
  // 不再用固定小表，避免词表里新增的「甲方/师兄/徒弟」等写回成自己。
  // 多候选时若能从关系句推断出该人物性别则据此选择，否则取第一个候选供读者确认。
  readerReverse(role, rels, from) {
    const map = this.relations || BUILTIN_RELATIONS;
    if (!map[role]) return role; // 未登记的关系视为对称，沿用原称呼
    const genders = new Map();
    for (const r of rels || []) {
      const g = GENDER_HINTS[r.role];
      if (g && r.to && !genders.has(r.to)) genders.set(r.to, g);
    }
    const cands = this.reverseCandidates(role, genders.get(from));
    return cands.length ? cands[0] : role;
  }

  colorFor(role) {
    const custom = this.relationColors && this.relationColors[role];
    return custom || roleColor(role);
  }

  ageIssues(records) {
    const issues = [];
    for (const rec of records) {
      const a = rec.age;
      const who = rec.file.basename;
      if (!a.birth && a.events.length) {
        issues.push({ level: 'info', who, text: '只记录事件、未写出生年（年龄可选，显示为「—」）' });
      }
      if (a.birth && a.inferredBirth) {
        issues.push({ level: 'info', who, text: `出生年 ${a.birth} 由事件年龄反推，建议用 birth 明确写出` });
      }
      for (const e of a.events) {
        if (a.birth && e.year < a.birth) {
          issues.push({ level: 'warn', who, text: `提醒：事件「${e.event}」${e.year} 年早于出生年 ${a.birth}（仅提醒，不会自动修改）` });
        }
        const calc = a.birth ? ageAt(a.birth, e.year, a.mode) : null;
        if (e.age != null && calc != null && e.age !== calc) {
          issues.push({ level: 'warn', who, text: `提醒：事件「${e.event}」写 ${e.age} 岁，按出生年 ${a.birth} 和${a.mode}算应为 ${calc} 岁（仅提醒，不会自动修改）` });
        }
      }
      if (a.events.length) {
        issues.push({ level: 'info', who, text: `时间轴 ${a.events.length} 个事件${a.birth ? `，出生 ${a.birth} 年（${a.mode}）` : ''}` });
      }
    }
    const birthByName = new Map();
    for (const rec of records) if (rec.age.birth) birthByName.set(rec.file.basename, rec.age.birth);
    for (const rec of records) {
      const myBirth = birthByName.get(rec.file.basename);
      if (!myBirth) continue;
      for (const rel of rec.rels) {
        const theirBirth = birthByName.get(rel.target);
        if (!theirBirth) continue;
        const older = myBirth - theirBirth;
        if (/^(父亲|母亲|爷爷|奶奶|祖父|祖母|外祖父|外祖母)$/.test(rel.role) && older < 15) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `常识提醒：${rel.target} 被称作「${rel.role}」，但只比你大 ${older} 岁（小说设定可忽略）` });
        }
        if (/^(儿子|女儿|孙子|孙女)$/.test(rel.role) && -older < 15) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `常识提醒：${rel.target} 被称作「${rel.role}」，但你只比对方大 ${-older} 岁（小说设定可忽略）` });
        }
        if (/^(哥哥|姐姐|兄|姐)$/.test(rel.role) && older <= 0) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `常识提醒：${rel.target} 被称作「${rel.role}」，但出生年不早于你` });
        }
        if (/^(弟弟|妹妹|弟|妹)$/.test(rel.role) && older >= 0) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `常识提醒：${rel.target} 被称作「${rel.role}」，但出生年不晚于你` });
        }
      }
    }
    return issues;
  }

  async checkConsistency() {
    const { records, groups, groupLinks, genders, nameToFile, addresses } = await this.collect();
    const byName = new Map();
    for (const rec of records) byName.set(rec.file.basename, rec);
    const issues = [];
    const storyYear = Number(this.settings.storyYear) || 0;
    let timedRels = 0;
    for (const rec of records) {
      for (const rel of rec.rels) {
        const target = byName.get(rel.target);
        if (!target) {
          issues.push({ level: 'error', who: rec.file.basename, text: `「${rel.role} → ${rel.target}」：目标笔记不存在` });
          continue;
        }
        // 同一对人物可以有多条不同类型的关系：只要有一条反向声明匹配就通过，
        // 不能拿 find() 的第一条去判「称呼冲突」。
        const backs = target.rels.filter((r) => r.target === rec.file.basename);
        if (!backs.length) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `「${rel.role} → ${rel.target}」：单向，${rel.target} 未声明反向` });
          continue;
        }
        const candidates = this.reverseCandidates(rel.role, genders.get(rec.file.basename));
        const matched = backs.filter((b) =>
          !candidates.length || candidates.includes(b.role) || (rel.reverse && b.role === rel.reverse));
        if (!matched.length) {
          issues.push({ level: 'error', who: rec.file.basename, text: `称呼冲突：你写「${rel.role} → ${rel.target}」，${rel.target} 写「${backs.map((b) => b.role).join(' / ')}」；应为 ${candidates.join(' / ')}` });
        }
        if (backs.length > 1) {
          issues.push({ level: 'info', who: rec.file.basename, text: `多重关系：与 ${rel.target} 之间有 ${backs.length} 条不同称呼的声明（${backs.map((b) => b.role).join('、')}），按类型并存` });
        }
        if (rel.certainty && rel.certainty !== '确定') {
          issues.push({ level: 'info', who: rec.file.basename, text: `「${rel.role} → ${rel.target}」：状态为 ${rel.certainty}` });
        }
        // 时间范围与缘由：只提醒、不修改笔记。
        if (rel.since || rel.until || rel.cause) timedRels++;
        const a = timePoint(rel.since);
        const b = timePoint(rel.until);
        if (a && b && a.kind === b.kind && a.kind !== 'text' && a.n > b.n) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `关系「${rel.role} → ${rel.target}」时间范围倒置：${a.text} 晚于 ${b.text}（仅提醒）` });
        }
        if (a && a.kind === 'year' && rec.age && rec.age.birth && a.n < rec.age.birth) {
          issues.push({ level: 'warn', who: rec.file.basename, text: `关系「${rel.role} → ${rel.target}」起点 ${a.text} 早于 ${rec.file.basename} 的出生年 ${rec.age.birth}（仅提醒）` });
        }
        if (storyYear && (a || b) && !timeVisible(rel, { kind: 'year', n: storyYear })) {
          const why = a && a.kind === 'year' && a.n > storyYear ? '尚未开始' : '已结束';
          issues.push({ level: 'info', who: rec.file.basename, text: `按故事基准年 ${storyYear}，关系「${rel.role} → ${rel.target}」${why}` });
        }
      }
    }
    const groupNames = new Set(groups.map((g) => g.name));
    for (const g of groups) {
      const missing = g.members.filter((m) => !nameToFile.has(m));
      if (missing.length) {
        issues.push({ level: 'error', who: g.name, text: `团组成员笔记不存在：${missing.join('、')}` });
      }
      if (g.members.length < 2) {
        issues.push({ level: 'warn', who: g.name, text: '团组成员少于 2 人' });
      }
      if (g.leader) {
        if (!nameToFile.has(g.leader)) {
          issues.push({ level: 'error', who: g.name, text: `领导「${g.leader}」的笔记不存在` });
        }
        issues.push({ level: 'info', who: g.name, text: `领导 ${g.leader}，下属 ${g.members.filter((m) => m !== g.leader).length} 人` });
      }
      if (g.parentName) {
        issues.push({ level: 'info', who: g.name, text: `隶属大家族「${g.parentName}」` });
      }
      for (const l of g.links) {
        if (!groupNames.has(l.target)) {
          issues.push({ level: 'warn', who: g.name, text: `团组关系「${l.role} → ${l.target}」：目标团组未声明` });
        }
      }
      issues.push({ level: 'info', who: g.name, text: `${g.type}，${g.members.length} 人：${g.members.join('、')}` });
    }
    for (const l of groupLinks) {
      issues.push({ level: 'info', who: l.source, text: `团组关系：${l.from} —${l.role}→ ${l.to}` });
    }
    // 称呼表独立于关系：同一条关系可以有多种叫法，这里只做存在性校验与展示。
    for (const a of addresses || []) {
      const missing = [a.by, a.to].filter((n) => !byName.has(n));
      if (missing.length) {
        issues.push({ level: 'warn', who: a.owner, text: `称呼「${a.term}」的人物笔记不存在：${missing.join('、')}` });
        continue;
      }
      issues.push({ level: 'info', who: a.by, text: `称呼：${a.by} 称 ${a.to} 为「${a.term}」${a.context ? '（' + a.context + '）' : ''}` });
    }
    issues.push(...this.ageIssues(records));
    const relCount = records.reduce((n, r) => n + r.rels.length, 0);
    const summary = `扫描 ${records.length} 篇人物笔记、${relCount} 条关系（${timedRels} 条带时间/缘由）、${(addresses || []).length} 条称呼、${groups.length} 个团组、${groupLinks.length} 条团组关系，发现 ${issues.length} 处待处理。`;
    if (!records.length) {
      const folder = safePath(this.settings.folder);
      issues.unshift({
        level: 'warn',
        who: '设置',
        text: folder
          ? `「人物笔记文件夹」指向 ${folder}，但这个文件夹里没有笔记；改成实际目录，或留空扫描全库`
          : '没有扫描到任何笔记'
      });
    }
    new CheckModal(this.app, summary, issues).open();
  }

  async fillReverse() {
    const active = this.app.workspace.getActiveFile();
    if (!active || active.extension !== 'md') {
      new obsidian.Notice('请先打开一篇人物笔记');
      return;
    }
    const { records, genders, nameToFile } = await this.collect();
    const me = records.find((r) => r.file.path === active.path);
    if (!me) {
      new obsidian.Notice('当前笔记不在扫描范围内');
      return;
    }
    let added = 0;
    let skipped = 0;
    const myGender = genders.get(me.file.basename);
    for (const rel of me.rels) {
      const target = nameToFile.get(rel.target);
      if (!target) { skipped++; continue; }
      const targetContent = await this.app.vault.cachedRead(target);
      const targetDecls = this.parseFrontmatter(target).concat(this.parseBody(target, targetContent));
      if (targetDecls.some((r) => r.target === me.file.basename)) { skipped++; continue; }
      let candidates = this.reverseCandidates(rel.role, myGender);
      if (rel.reverse) candidates = [rel.reverse];
      if (!candidates.length) { skipped++; continue; }
      const reverse = candidates[0];
      const certainty = myGender ? '确定' : '待确认';
      await this.app.fileManager.processFrontMatter(target, (fm) => {
        if (!Array.isArray(fm.relations)) fm.relations = [];
        fm.relations.push({
          target: me.file.basename,
          role: reverse,
          reverse: rel.role,
          certainty: certainty
        });
      });
      added++;
    }
    new obsidian.Notice(`已在对方笔记补全 ${added} 条反向关系，跳过 ${skipped} 条（已存在或无法推断）`);
  }

  async fillLeaderRelations() {
    const { records, groups, nameToFile } = await this.collect();
    const leaders = groups.filter((g) => g.leader);
    if (!leaders.length) {
      new obsidian.Notice('没有找到带领导的团组');
      return;
    }
    let added = 0;
    let skipped = 0;
    for (const g of leaders) {
      const target = nameToFile.get(g.leader);
      if (!target) { skipped++; continue; }
      const content = await this.app.vault.cachedRead(target);
      const decls = this.parseFrontmatter(target).concat(this.parseBody(target, content));
      const toAdd = [];
      for (const m of g.members.map(norm)) {
        if (m === g.leader) continue;
        if (!nameToFile.has(m)) { skipped++; continue; }
        if (decls.some((r) => r.target === m && /^(下属|员工|成员)$/.test(r.role))) { skipped++; continue; }
        toAdd.push(m);
      }
      if (!toAdd.length) continue;
      await this.app.fileManager.processFrontMatter(target, (fm) => {
        if (!Array.isArray(fm.relations)) fm.relations = [];
        for (const m of toAdd) {
          fm.relations.push({ target: m, role: '下属', reverse: '领导', certainty: '确定' });
        }
      });
      added += toAdd.length;
    }
    new obsidian.Notice(`已为领导写入 ${added} 条「下属」声明，跳过 ${skipped} 条`);
  }

  ageAtFor(rec, year) {
    const v = ageAt(rec.age && rec.age.birth, year, rec.age && rec.age.mode);
    return v == null ? '—' : v + ' 岁';
  }

  async checkAge() {
    const { records } = await this.collect();
    const issues = this.ageIssues(records);
    const withBirth = records.filter((r) => r.age.birth).length;
    const eventCount = records.reduce((n, r) => n + r.age.events.length, 0);
    const summary = `扫描 ${records.length} 篇人物笔记：${withBirth} 篇有出生年、${eventCount} 个时间轴事件，产生 ${issues.length} 条提醒。所有提醒仅供参考，不会自动修改任何笔记。`;
    new CheckModal(this.app, summary, issues).open();
  }

  async showAgeQuick(file) {
    const { records } = await this.collect();
    const rec = records.find((r) => r.file.path === file.path);
    if (!rec) {
      new obsidian.Notice('当前笔记不在扫描范围内');
      return;
    }
    const a = rec.age;
    const lines = [
      `出生：${a.birth ? a.birth + ' 年' : '未记录'}${a.inferredBirth ? '（由事件年龄反推）' : ''}`,
      `年龄算法：${a.mode}`
    ];
    if (this.settings.storyYear) lines.push(`故事基准年：${this.settings.storyYear} 年 → ${this.ageAtFor(rec, this.settings.storyYear)}`);
    const rows = [];
    if (a.birth) rows.push([a.birth, '出生', '0 岁', '', '']);
    for (const e of a.events) {
      rows.push([e.year, e.event, this.ageAtFor(rec, e.year), e.note, e.place]);
    }
    new TimelineModal(this.app, file.basename + ' · 年龄与时间轴', ['年份', '事件', '年龄', '备注', '地点'], rows, lines.join('\n')).open();
  }

  askYear() {
    new YearModal(this.app, async (raw) => {
      const year = toYear(raw);
      if (!year) {
        new obsidian.Notice('请输入 3～4 位年份');
        return;
      }
      const { records } = await this.collect();
      const rows = [];
      for (const rec of records) {
        const age = ageAt(rec.age.birth, year, rec.age.mode);
        rows.push([year, rec.file.basename, age == null ? '—' : age + ' 岁',
          rec.age.birth ? rec.age.birth + ' 年出生' : '未记出生年',
          rec.age.events.length ? `最后事件：${rec.age.events[rec.age.events.length - 1].event}` : '']);
      }
      new TimelineModal(this.app, `${year} 年 · 众人年龄`, ['年份', '人物', '年龄', '出生', '备注'], rows,
        `按${this.settings.ageMode}计算；未写出生年的人物显示为「—」`).open();
    }).open();
  }

  async buildTimelineCanvas() {
    const { records } = await this.collect();
    const byYear = new Map();
    const push = (year, text) => {
      if (!year) return;
      if (!byYear.has(year)) byYear.set(year, []);
      byYear.get(year).push(text);
    };
    for (const rec of records) {
      const a = rec.age;
      const who = rec.file.basename;
      if (a.birth) push(a.birth, `${who}：出生（0 岁）`);
      for (const e of a.events) {
        const age = ageAt(a.birth, e.year, a.mode);
        const detail = `${who}${age == null ? '' : '（' + age + ' 岁）'}：${e.event}`
          + (e.note ? ' — ' + e.note : '') + (e.place ? ' @' + e.place : '');
        push(e.year, detail);
      }
    }
    const years = Array.from(byYear.keys()).sort((x, y) => x - y);
    if (!years.length) {
      new obsidian.Notice('没有找到出生年或时间轴事件');
      return;
    }
    const nodes = [{
      id: 'title', type: 'text', text: '人物时间轴 · 年龄随事件变化',
      x: 0, y: -140, width: 720, height: 60, color: '6'
    }];
    years.forEach((y, i) => {
      const lines = byYear.get(y);
      nodes.push({
        id: 'y' + i, type: 'text',
        text: `${y} 年\n` + lines.join('\n'),
        x: 0, y: i * 150, width: 720,
        height: Math.max(80, 46 + lines.length * 26),
        color: '4'
      });
    });
    const folderDefault = safePath(this.settings.folder);
    const raw = safePath(this.settings.timelineCanvasPath)
      || (folderDefault ? folderDefault + '/时间轴.canvas' : '时间轴.canvas');
    const folder = raw.substring(0, raw.lastIndexOf('/'));
    if (folder) await this.ensureFolder(folder);
    const existing = this.app.vault.getAbstractFileByPath(raw);
    if (existing instanceof obsidian.TFolder) {
      new obsidian.Notice(`时间轴画布路径是一个文件夹，已停止写入：${raw}`);
      return;
    }
    if (existing && !(existing instanceof obsidian.TFile && existing.extension === 'canvas')) {
      new obsidian.Notice(`时间轴画布路径已被非画布文件占用，已停止写入：${raw}`);
      return;
    }
    const data = JSON.stringify({ nodes, edges: [] }, null, 2);
    if (existing) await this.app.vault.modify(existing, data);
    else await this.app.vault.create(raw, data);
    new obsidian.Notice(`已生成时间轴画布：${years.length} 个年份节点 → ${raw}`);
    const leaf = this.app.workspace.getLeaf(true);
    const opened = this.app.vault.getAbstractFileByPath(raw);
    if (opened && leaf) await leaf.openFile(opened);
  }

  async insertBodyTemplate(key) {
    const text = BODY_TEMPLATES[key];
    if (!text) return;
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== 'md') {
      new obsidian.Notice('请先打开一篇人物笔记，再点按钮');
      return;
    }
    const next = (value) => String(value || '').replace(/\s*$/, '') + '\n\n' + text + '\n';
    // 当前笔记优先走 Editor API：直接 Vault.modify 会丢光标、滚动位置和折叠状态。
    const view = this.app.workspace.getActiveViewOfType
      ? this.app.workspace.getActiveViewOfType(obsidian.MarkdownView)
      : null;
    if (view && view.file && view.file.path === file.path && view.editor) {
      view.editor.setValue(next(view.editor.getValue()));
      const last = Math.max(0, view.editor.lineCount() - 1);
      view.editor.setCursor({ line: last, ch: 0 });
    } else {
      const content = await this.app.vault.read(file);
      await this.app.vault.modify(file, next(content));
    }
    new obsidian.Notice(`已插入：${text} —— 请改成实际内容`);
  }

  async runAction(key) {
    if (BODY_TEMPLATES[key]) return this.insertBodyTemplate(key);
    const active = this.app.workspace.getActiveFile();
    switch (key) {
      case 'check': return this.checkConsistency();
      case 'checkAge': return this.checkAge();
      case 'reverse': return this.fillReverse();
      case 'leader': return this.fillLeaderRelations();
      case 'canvas': return this.buildCanvas();
      case 'timeline': return this.buildTimelineCanvas();
      case 'year': return this.askYear();
      case 'view': return this.activateView();
      case 'ageQuick':
        if (!active || active.extension !== 'md') { new obsidian.Notice('请先打开一篇人物笔记'); return; }
        return this.showAgeQuick(active);
      case 'ageTemplate':
        if (!active || active.extension !== 'md') { new obsidian.Notice('请先打开一篇人物笔记'); return; }
        return this.insertAgeTemplate(active);
      default:
        new obsidian.Notice('未知操作：' + key);
    }
  }

  async setRole(role) {
    this.settings.role = role;
    await this.saveSettings();
  }

  openRoleModal() {
    new RoleModal(this.app, this).open();
  }

  async activateReaderView() {
    const leaves = this.app.workspace.getLeavesOfType(READER_VIEW_TYPE);
    if (leaves.length) {
      await this.app.workspace.revealLeaf(leaves[0]);
      return;
    }
    const leaf = this.app.workspace.getLeaf(true);
    if (leaf) {
      await leaf.setViewState({ type: READER_VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
    }
  }

  // 贪婪正则会把「顾婷的」「顾婷笑」当成两个人。这里按两字前缀归并：
  // 同一个前缀出现多种收尾、且其中至少一个是虚词/标点常见的收尾字时，判为同一人。
  // 关键约束：两字前缀本身必须在原文中作为完整人名出现过（counts 里有独立计数），
  // 否则「顾长风 / 顾长笑」这类两个真实三字名会被误并成不存在的「顾长」。
  refineNames(counts) {
    const canonical = new Map();
    const merged = new Map(counts);
    const byPrefix = new Map();
    for (const name of merged.keys()) {
      if (name.length !== 3) continue;
      const prefix = name.slice(0, 2);
      if (!byPrefix.has(prefix)) byPrefix.set(prefix, []);
      byPrefix.get(prefix).push(name);
    }
    for (const [prefix, variants] of byPrefix) {
      const hasStrong = variants.some((v) => NAME_TAIL_STRONG.has(v.slice(2)));
      const hasWeak = variants.length >= 2 && variants.some((v) => NAME_TAIL_WEAK.has(v.slice(2)));
      if (!hasStrong && !hasWeak) continue;
      // 「的了着是」这类字不可能落在人名末尾，强收尾即使前缀没单独出现过也合并
      // （「沈清的」→「沈清」）；弱收尾仍要求两字前缀本身是独立人名，
      // 否则「顾长风 / 顾长笑」这类两个真实三字名会被误并成不存在的「顾长」。
      if (!hasStrong && !merged.has(prefix)) continue;
      let total = merged.get(prefix) || 0;
      for (const v of variants) { total += merged.get(v) || 0; merged.delete(v); canonical.set(v, prefix); }
      merged.set(prefix, total);
    }
    for (const name of Array.from(merged.keys())) {
      if (name.length === 3 && NAME_TAIL_TITLES.test(name) && !merged.has(name.slice(0, 2))) {
        merged.delete(name);
      }
    }
    return { canonical, counts: merged };
  }

  // 别称映射：设置里的 JSON 对象 {"贾宝玉": ["宝玉", "怡红公子"]}。
  // 只用于出场次数合并与关系抽取时的名字归一，不改写原文，读者看到的依据仍是原句。
  buildAliasMap() {
    const map = new Map();
    const raw = String(this.settings.aliasesJson || '').trim();
    if (!raw) return map;
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) { return map; }
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') return map;
    const pairs = [];
    for (const main of Object.keys(parsed)) {
      const key = norm(main);
      if (!key) continue;
      const list = (Array.isArray(parsed[main]) ? parsed[main] : [parsed[main]])
        .map(norm).filter((a) => a && a !== key);
      for (const a of list) pairs.push([a, key]);
    }
    // 长别称优先，避免「公子」先于「怡红公子」被占用。
    pairs.sort((a, b) => b[0].length - a[0].length);
    for (const [a, key] of pairs) if (!map.has(a)) map.set(a, key);
    return map;
  }

  applyAliasCounts(raw, refined) {
    const map = this.buildAliasMap();
    if (!map.size) return 0;
    let added = 0;
    for (const [alias, main] of map) {
      // 别称是主名的子串时（宝玉 ⊂ 贾宝玉），扣掉主名里已数过的部分，避免双计。
      let n = raw.split(alias).length - 1;
      if (main.includes(alias)) n -= raw.split(main).length - 1;
      if (n <= 0) continue;
      refined.counts.set(main, (refined.counts.get(main) || 0) + n);
      refined.canonical.set(alias, main);
      refined.counts.delete(alias);
      added += n;
    }
    return added;
  }

  extractFromText(text) {
    const raw = String(text || '');
    const namePattern = `(?:${COMPOUND_SURNAMES.join('|')}|[${SINGLE_SURNAMES}])[\\u4e00-\\u9fa5]{1,2}`;
    const nameRe = new RegExp(namePattern, 'g');
    const counts = new Map();
    let m;
    while ((m = nameRe.exec(raw)) !== null) {
      const name = m[0];
      if (NAME_STOPWORDS.has(name)) continue;
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    const refined = this.refineNames(counts);
    // refineNames 会把「方才说」「许多道」这类三字串并回两字前缀，合并后要再过一次停用词，
    // 否则「方才」「许多」会绕过 nameRe 阶段的过滤重新混进候选人物。
    for (const name of Array.from(refined.counts.keys())) {
      if (NAME_STOPWORDS.has(name)) refined.counts.delete(name);
    }
    // 两字候选里以虚词/处所字收尾的，基本不是人名（白了/余岁/秦国/秦宫）。
    for (const name of Array.from(refined.counts.keys())) {
      if (name.length === 2 && /[了着是呢吧啊呀岁国宫城]$/.test(name)) {
        refined.counts.delete(name);
      }
    }
    // 别称合并：把「宝玉」等叫法的出现次数并到主名上，并让关系抽取能把别名归一到主名。
    // 有别称表担保的主名不再受下面的「姓名语境」过滤，否则原文只写别名时主名会被误删。
    const aliasProtected = new Set(this.buildAliasMap().values());
    this.applyAliasCounts(raw, refined);
    // 姓名语境：只保留至少一次出现在「说/道/问/：」等语境里的候选。
    // 这一条能一次性滤掉「许多/于你/任务/高台上」这类常用词，代价是极少提及的配角会被误杀。
    const CTX = '说道问答曰笑看听闻见望叫喊喝叹怒惊命令率拜退进来去回走出入站坐唱哭';
    const inNameContext = (name) => {
      for (let i = raw.indexOf(name); i >= 0; i = raw.indexOf(name, i + 1)) {
        const tail = raw.slice(i + name.length, i + name.length + 2);
        if (!tail) return true;
        if (tail[0] === '：' || tail[0] === ':') return true;
        if (CTX.includes(tail[0]) || (tail[1] && CTX.includes(tail[1]))) return true;
      }
      return false;
    };
    // 关系句两端的人名无条件保留：它们可能只出现在「A 的 B 是 C」里。
    const rolePattern = this.rolePattern || buildRolePattern(BUILTIN_RELATIONS);
    const p1 = new RegExp(`(${namePattern})的(${rolePattern})是(${namePattern})`, 'g');
    const p2 = new RegExp(`(${namePattern})是(${namePattern})的(${rolePattern})`, 'g');
    const rawRels = [];
    const relNames = new Set();
    let mm;
    while ((mm = p1.exec(raw)) !== null) {
      rawRels.push({ from: mm[1], role: mm[2], to: mm[3], evidence: mm[0] });
      relNames.add(mm[1]); relNames.add(mm[3]);
    }
    while ((mm = p2.exec(raw)) !== null) {
      rawRels.push({ from: mm[2], role: mm[3], to: mm[1], evidence: mm[0] });
      relNames.add(mm[1]); relNames.add(mm[2]);
    }
    for (const name of Array.from(refined.counts.keys())) {
      if (relNames.has(name) || aliasProtected.has(name)) continue;
      if (!inNameContext(name)) refined.counts.delete(name);
    }

    const rels = [];
    const seen = new Set();
    const weights = new Map();
    const addRel = (fromRaw, role, toRaw, evidence, weight) => {
      const from = refined.canonical.get(fromRaw) || fromRaw;
      const to = refined.canonical.get(toRaw) || toRaw;
      if (!from || !to || from === to) return;
      if (!refined.counts.has(from) || !refined.counts.has(to)) return;
      const key = `${from}|${role}|${to}`;
      if (seen.has(key)) {
        weights.set(key, (weights.get(key) || 1) + (Number(weight) || 1));
        return;
      }
      seen.add(key);
      weights.set(key, Number(weight) || 1);
      rels.push({ from, role, to, evidence: String(evidence || '').slice(0, 60) });
    };
    for (const r of rawRels) addRel(r.from, r.role, r.to, r.evidence);

    const sentences = raw.split(/[。！？!?；;\n]+/).filter((s) => s.trim().length > 3);
    const top = Array.from(refined.counts.keys()).sort((a, b) => refined.counts.get(b) - refined.counts.get(a)).slice(0, READER_MAX_PEOPLE);
    // 「交谈」按共现次数累计：只出现一次的对话对不连边，否则整张图会变成毛线团。
    // 别称也要参与共现判断：原文写的是「宝玉」「凤姐」，主名「贾宝玉」「王熙凤」正文里很少出现；
    // 句子上限从 300 提到 6000，否则长篇只能看到开头的几句。
    const aliasMap = this.buildAliasMap();
    const variantsOf = new Map();
    for (const name of top) variantsOf.set(name, [name]);
    for (const [alias, main] of aliasMap) {
      if (variantsOf.has(main)) variantsOf.get(main).push(alias);
    }
    const talkCount = new Map();
    const talkSentence = new Map();
    for (const s of sentences.slice(0, 6000)) {
      if (!/[说道问告诉遇见看见]/.test(s)) continue;
      const found = [];
      for (const n of top) {
        if (variantsOf.get(n).some((v) => s.includes(v))) found.push(n);
      }
      if (found.length < 2) continue;
      const key = found[0] + '>' + found[1];
      talkCount.set(key, (talkCount.get(key) || 0) + 1);
      if (!talkSentence.has(key)) talkSentence.set(key, s.trim());
    }
    const talkMin = Number(this.settings.talkMin) || 2;
    const addTalk = (min) => {
      for (const [key, times] of talkCount) {
        if (times < min) continue;
        const [from, to] = key.split('>');
        addRel(from, '交谈', to, talkSentence.get(key), times);
      }
    };
    addTalk(talkMin);
    // 阈值 2 一条都没抽到时，自动放宽到 1，免得整页空白。
    if (!rels.length && talkMin > 1) addTalk(1);
    // 按次数从多到少排：关系表和图都先用最密切的那几条。
    for (const r of rels) r.weight = weights.get(`${r.from}|${r.role}|${r.to}`) || 1;
    rels.sort((a, b) => b.weight - a.weight);
    const people = Array.from(refined.counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, READER_MAX_PEOPLE);
    const reminders = this.extractAgeReminders(raw);
    // 英文小说的基础初筛结果与中文结果合并；中文逻辑保持原样，不受影响。
    const en = this.extractEnglish(raw);
    const peopleMap = new Map();
    for (const p of people.concat(en.people)) {
      peopleMap.set(p.name, (peopleMap.get(p.name) || 0) + p.count);
    }
    const mergedPeople = Array.from(peopleMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, READER_MAX_PEOPLE);
    // 只保留名单内 20 人之间的关系：第 21 名之后的人物及其关系一律不计入。
    const allowNames = new Set(mergedPeople.map((p) => p.name));
    const mergedRels = [];
    const mergedSeen = new Set();
    for (const r of rels.concat(en.rels)) {
      if (!allowNames.has(r.from) || !allowNames.has(r.to)) continue;
      const key = `${r.from}|${r.role}|${r.to}`;
      if (mergedSeen.has(key)) continue;
      mergedSeen.add(key);
      mergedRels.push(r);
    }
    return { people: mergedPeople, rels: mergedRels, reminders };
  }

  // 英文小说的基础初筛：首字母大写的人名 + 三类英文关系句式。
  // 只在文本里确实有较多拉丁字母时启用，中文小说走原逻辑、结果不受影响。
  extractEnglish(raw) {
    const latin = (raw.match(/[A-Za-z]/g) || []).length;
    if (latin < 40) return { people: [], rels: [] };

    const counts = new Map();
    const nameRe = /\b([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?)\b/g;
    let m;
    while ((m = nameRe.exec(raw)) !== null) {
      const name = m[1].trim().replace(/\s+/g, ' ');
      if (EN_NAME_STOPWORDS.has(name.split(' ')[0]) || EN_NAME_STOPWORDS.has(name)) continue;
      counts.set(name, (counts.get(name) || 0) + 1);
    }

    const rolePat = englishRolePattern(this.relations || BUILTIN_RELATIONS);
    const enName = `[A-Z][a-z]{2,}(?:\\s+[A-Z][a-z]{2,})?`;
    const pats = [
      { re: new RegExp(`(${enName})(?:'s|’s)\\s+(${rolePat})\\s+is\\s+(${enName})\\b`, 'g'), from: 1, role: 2, to: 3 },
      { re: new RegExp(`(${enName})\\s+is\\s+(${enName})(?:'s|’s)\\s+(${rolePat})\\b`, 'g'), from: 2, role: 3, to: 1 },
      { re: new RegExp(`(${enName})\\s+is\\s+the\\s+(${rolePat})\\s+of\\s+(${enName})\\b`, 'g'), from: 3, role: 2, to: 1 }
    ];
    const rels = [];
    const seen = new Set();
    const keep = new Set();
    for (const p of pats) {
      let mm;
      while ((mm = p.re.exec(raw)) !== null) {
        const from = mm[p.from].trim();
        const to = mm[p.to].trim();
        const role = mm[p.role].trim();
        if (from === to) continue;
        if (EN_NAME_STOPWORDS.has(from.split(' ')[0]) || EN_NAME_STOPWORDS.has(to.split(' ')[0])) continue;
        if (!counts.has(from)) counts.set(from, 1);
        if (!counts.has(to)) counts.set(to, 1);
        keep.add(from); keep.add(to);
        const key = `${from}|${role}|${to}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rels.push({ from, role, to, evidence: mm[0].slice(0, 60) });
      }
    }
    const people = Array.from(counts.entries())
      .filter(([name, n]) => n >= 2 || keep.has(name))
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, READER_MAX_PEOPLE);
    return { people, rels };
  }

  // 年龄与时间事件只作只读提醒：不写进人物笔记，也不参与关系图。
  extractAgeReminders(text) {
    const raw = String(text || '');
    const out = [];
    const seen = new Set();
    const push = (type, textValue, evidence) => {
      const ev = String(evidence || '').trim().slice(0, 70);
      const key = type + '|' + textValue + '|' + ev;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ type, text: textValue, evidence: ev });
    };
    const sentences = raw.split(/[。！？!?；;\n]+/).filter((s) => s.trim().length > 2);
    for (const s of sentences.slice(0, 400)) {
      let m;
      const reBorn = /(?:(\d{3,4})\s*年\s*(?:出)?生|生于\s*(\d{3,4})\s*年)/g;
      while ((m = reBorn.exec(s)) !== null) {
        const y = m[1] || m[2];
        push('出生年', `文中提到出生年 ${y} 年`, s);
      }
      const reAge = /(?:今年|时年|年仅|已经|才有|正好)?\s*(\d{1,3})\s*岁/g;
      while ((m = reAge.exec(s)) !== null) {
        const a = Number(m[1]);
        if (a > 0 && a < 130) push('年龄', `文中提到 ${a} 岁`, s);
      }
      const reYear = /(\d{3,4})\s*年/g;
      while ((m = reYear.exec(s)) !== null) {
        const y = Number(m[1]);
        if (y < 1000 || y > 2100) continue;
        if (/生|出生/.test(s) && new RegExp(y + '\\s*年\\s*(?:出)?生').test(s)) continue;
        if (!/(入职|入学|毕业|嫁|娶|出生|去世|逝世|登基|即位|封|任|升|迁|战|病|卒|回|离|到|见|进|考|中|赴|归|丧|葬|袭|生下|产下|结婚)/.test(s)) continue;
        push('时间事件', `文中提到 ${y} 年的事件`, s);
      }
    }
    return out.slice(0, 20);
  }

  async ensureFolder(path) {
    const parts = safePath(path).split('/').filter(Boolean);
    let cur = '';
    for (const part of parts) {
      cur = cur ? cur + '/' + part : part;
      if (!this.app.vault.getAbstractFileByPath(cur)) {
        await this.app.vault.createFolder(cur);
      }
    }
  }

  async saveReaderResult(book, people, rels, groups, groupLinks) {
    const safe = safeFileName(book) || '未命名小说';
    const base = safePath(this.settings.readerFolder) || '人物关系助手/读者分析';
    await this.ensureFolder(base);
    let folder = base + '/' + safe;
    let i = 2;
    while (this.app.vault.getAbstractFileByPath(folder)) folder = base + '/' + safe + '-' + (i++);
    await this.app.vault.createFolder(folder);

    const byPerson = new Map(people.map((p) => [p.name, []]));
    for (const r of rels) {
      if (!byPerson.has(r.from)) continue;
      const line = `- ${r.role}：[[${r.to}]]`;
      if (!byPerson.get(r.from).includes(line)) byPerson.get(r.from).push(line);
      const back = this.readerReverse(r.role, rels, r.from);
      if (byPerson.has(r.to)) {
        const backLine = `- ${back}：[[${r.from}]]`;
        if (!byPerson.get(r.to).includes(backLine)) byPerson.get(r.to).push(backLine);
      }
    }
    // 团组关系可选：只在读者启用并提供时写入。groups 写进第一篇人物笔记的 frontmatter，
    // 之后作者工具的检查一致性、补全、再出图都能读到；成员不足 2 的团组不写入
    //（parseGroupsFrontmatter 会跳过），但画布仍由 extraGroups 直接注入。
    const extraGroups = (Array.isArray(groups) ? groups : []).map((g) => ({
      name: norm(g.name),
      members: (g.members || []).map(norm).filter(Boolean),
      links: (g.links || []).map((l) => ({ target: norm(l.target), role: norm(l.role) }))
        .filter((l) => l.target && l.role)
    })).filter((g) => g.name);
    const declared = extraGroups.filter((g) => g.members.length >= 2);
    const groupsYaml = declared.length ? 'groups:\n' + declared.map((g) => {
      const rows = ['  - type: 团组', '    name: ' + g.name, '    members: [' + g.members.join(', ') + ']'];
      if (g.links.length) {
        rows.push('    links:');
        for (const l of g.links) rows.push('      - target: ' + l.target, '        role: ' + l.role);
      }
      return rows.join('\n');
    }).join('\n') + '\n' : '';

    let written = 0;
    for (const p of people) {
      const fileBase = safeFileName(p.name);
      if (!fileBase) continue;
      const lines = byPerson.get(p.name);
      const body = lines.length ? lines.join('\n') + '\n' : '- （暂无关系，可在插件中继续添加）\n';
      // 不写 # 名字：画布卡片已经显示文件名，再写一遍会重复两行。
      const fmLines = [];
      if (p.identity) fmLines.push('identity: ' + p.identity);
      if (p.job) fmLines.push('job: ' + p.job);
      if (p.birth) fmLines.push('birth: ' + p.birth);
      // 出现次数 >1 的关系把强度写进 frontmatter，作者模式的矩阵与 CSV 才能读到；
      // 正文仍保留同样的声明，collect() 按「称呼 > 对象」去重，frontmatter 优先。
      const strong = rels.filter((r) => r.from === p.name && Number(r.weight) > 1);
      const relYaml = strong.length ? 'relations:\n' + strong.map((r) =>
        ['  - target: ' + r.to, '    role: ' + r.role, '    intensity: ' + Number(r.weight)].join('\n')
      ).join('\n') + '\n' : '';
      const fmText = fmLines.join('\n') + (fmLines.length ? '\n' : '')
        + relYaml + (written === 0 ? groupsYaml : '');
      const front = fmText ? '---\n' + fmText + '---\n\n' : '';
      const content = `${front}从小说《${safe}》初筛并经读者确认的人物关系。\n\n## 关系\n${body}`;
      const target = folder + '/' + fileBase + '.md';
      if (this.app.vault.getAbstractFileByPath(target)) continue;
      await this.app.vault.create(target, content);
      written++;
    }

    const oldFolder = this.settings.folder;
    const oldCanvas = this.settings.canvasPath;
    const oldSlice = this.settings.canvasSliceYear;
    try {
      this.settings.folder = folder;
      this.settings.canvasPath = folder + '/人物关系.canvas';
      // 读者首次生成给全量图；切片是设置里手动出图的选项，别让结果文件夹缺主画布。
      this.settings.canvasSliceYear = 0;
      await this.buildCanvas({ includeAll: true, extraGroups });
    } finally {
      this.settings.folder = oldFolder;
      this.settings.canvasPath = oldCanvas;
      this.settings.canvasSliceYear = oldSlice;
      await this.saveSettings();
    }
    const glNote = Array.isArray(groupLinks) && groupLinks.length ? `，含 ${groupLinks.length} 条团组关系` : '';
    new obsidian.Notice(`已生成：${written} 个人物笔记 + 关系画布${glNote} → ${folder}。年龄与时间事件仅提醒，未写入。`);
    return folder;
  }

  async activateAuthorView() {
    const leaves = this.app.workspace.getLeavesOfType(AUTHOR_VIEW_TYPE);
    if (leaves.length) {
      await this.app.workspace.revealLeaf(leaves[0]);
      return;
    }
    const leaf = this.app.workspace.getLeaf(true);
    if (leaf) {
      await leaf.setViewState({ type: AUTHOR_VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
    }
  }

  async insertAgeTemplate(file) {
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      if (fm.birth == null) fm.birth = 1980;
      if (!Array.isArray(fm.timeline)) fm.timeline = [
        { year: 2000, event: '在这里写事件', note: '备注可留空' }
      ];
    });
    new obsidian.Notice('已插入 birth / timeline 模板，请把年份与事件改成实际内容');
  }

  async buildCanvas(opts) {
    const collected = await this.collect();
    const records = collected.records;
    const nameToFile = collected.nameToFile;
    let groups = collected.groups;
    // 新建笔记的 metadataCache 可能尚未索引，读者刚选的团组直接注入，避免当场画布漏掉。
    if (opts && Array.isArray(opts.extraGroups) && opts.extraGroups.length) {
      const byName = new Map(groups.map((g) => [g.name, g]));
      for (const g of opts.extraGroups) {
        const ex = byName.get(g.name);
        if (ex) {
          for (const l of g.links) {
            if (!ex.links.some((x) => x.target === l.target && x.role === l.role)) ex.links.push(l);
          }
        } else {
          const ng = {
            type: '团组', name: g.name, members: g.members || [],
            leader: '', parent: '', links: g.links || [], source: 'derived'
          };
          groups.push(ng);
          byName.set(g.name, ng);
        }
      }
    }
    const personNames = new Set();
    if (opts && opts.includeAll) {
      for (const rec of records) personNames.add(rec.file.basename);
    }
    for (const rec of records) if (rec.rels.length) personNames.add(rec.file.basename);
    for (const g of groups) {
      for (const m of g.members) if (nameToFile.has(m)) personNames.add(m);
    }
    const order = [];
    if (this.settings.showGroups) {
      for (const g of groups) {
        for (const m of g.members) {
          if (personNames.has(m) && !order.includes(m)) order.push(m);
        }
      }
    }
    for (const n of personNames) if (!order.includes(n)) order.push(n);

    if (!order.length) {
      new obsidian.Notice('没有找到人物笔记，未生成画布（检查「人物笔记文件夹」设置）');
      return;
    }

    // 画布切片：设置里填年份或「第N回」时，只画当时有效的关系，并另存一份画布，
    // 不覆盖全量图。没写 since/until 的关系一律保留。
    const sp = this.settings.canvasSliceYear ? timePoint(this.settings.canvasSliceYear) : null;
    const slicePoint = sp && sp.kind !== 'text' ? sp : null;
    const basePath = safePath(this.settings.canvasPath) || '人物关系.canvas';
    const sliceTag = slicePoint ? (slicePoint.kind === 'year' ? `${slicePoint.n}年` : `第${slicePoint.n}回`) : '';
    const canvasPathEarly = sliceTag ? basePath.replace(/\.canvas$/i, `-${sliceTag}.canvas`) : basePath;
    if (slicePoint && !(opts && opts.includeAll)) {
      const visible = new Set();
      for (const rec of records) {
        for (const rel of rec.rels) {
          if (!timeVisible(rel, slicePoint) || !nameToFile.has(rel.target)) continue;
          visible.add(rec.file.basename);
          visible.add(rel.target);
        }
      }
      for (const n of Array.from(personNames)) if (!visible.has(n)) personNames.delete(n);
    }
    // 重新生成时保留用户在 Canvas 里拖过的位置：按文件路径匹配旧节点（切片图读切片图）。
    const priorPositions = (opts && opts.fresh)
      ? new Map()
      : await this.readCanvasPositions(canvasPathEarly);

    const nodes = [];
    const ageNotes = [];
    const ageNoteFor = [];
    const edges = [];
    const idOf = new Map();
    order.forEach((name, i) => {
      const id = 'n' + (i + 1);
      idOf.set(name, id);
      const file = nameToFile.get(name);
      const saved = priorPositions.get(file.path);
      const nx = saved ? saved.x : (i % 4) * 280;
      const ny = saved ? saved.y : Math.floor(i / 4) * 150;
      nodes.push({
        id,
        type: 'file',
        file: file.path,
        x: nx,
        y: ny,
        width: 240,
        height: 90
      });
      if (this.settings.showAgeOnCanvas && file) {
        const rec = records.find((r) => r.file.path === file.path);
        const age = rec ? this.ageOfRecord(rec) : null;
        if (age != null) {
          ageNoteFor.push(name);
          ageNotes.push({
            id: 'a' + (ageNotes.length + 1),
            type: 'text',
            text: age + ' 岁',
            // 放在卡片下方 6px 处：卡片高 90、行距 150，不会压到下一张卡片。
            x: nx + 8,
            y: ny + 96,
            width: 120,
            height: 28,
            color: '5'
          });
        }
      }
    });

    for (const rec of records) {
      const from = idOf.get(rec.file.basename);
      if (!from) continue;
      for (const rel of rec.rels) {
        const to = idOf.get(rel.target);
        if (!to) continue;
        if (slicePoint && !timeVisible(rel, slicePoint)) continue;
        edges.push({
          id: 'e' + (edges.length + 1),
          fromNode: from,
          toNode: to,
          fromSide: 'bottom',
          toSide: 'top',
          label: rel.role,
          color: (this.settings.colorByStance && rel.stance)
            ? groupLinkTone(rel.stance).color
            : (this.settings.colorByRole ? this.colorFor(rel.role) : undefined)
        });
      }
    }

    for (const g of groups) {
      if (!g.leader) continue;
      const leaderId = idOf.get(g.leader);
      if (!leaderId) continue;
      for (const m of g.members.map(norm)) {
        if (m === g.leader) continue;
        const subId = idOf.get(m);
        if (!subId) continue;
        edges.push({
          id: 'e' + (edges.length + 1),
          fromNode: leaderId,
          toNode: subId,
          fromSide: 'bottom',
          toSide: 'top',
          label: '领导',
          color: '2'
        });
        edges.push({
          id: 'e' + (edges.length + 1),
          fromNode: subId,
          toNode: leaderId,
          fromSide: 'top',
          toSide: 'bottom',
          label: '下属',
          color: '2'
        });
      }
    }

    // 力导向布局：连线多的节点靠近，减少交叉；手动拖过的坐标优先，不再重排。
    const nameById = new Map();
    for (const [name, id] of idOf) nameById.set(id, name);
    if (!priorPositions.size) {
      const linkPairs = edges
        .map((e) => ({ from: nameById.get(e.fromNode), to: nameById.get(e.toNode) }))
        .filter((e) => e.from && e.to);
      // 孤立人物（没有任何连线）不进力导向：斥力会把它们推到几千像素之外，整张画布被撑得巨大。
      // 有连线的人物照旧力导向；孤立人物统一排在主图下方，5 列一行。
      const linked = new Set();
      for (const e of linkPairs) { linked.add(e.from); linked.add(e.to); }
      const linkedOrder = order.filter((name) => linked.has(name));
      const laid = linkedOrder.length ? this.layoutForce(linkedOrder, linkPairs) : new Map();
      const anchor = [];
      for (const n of nodes) {
        const p = laid.get(nameById.get(n.id));
        if (p) { n.x = p.x; n.y = p.y; anchor.push(n); }
      }
      const loose = nodes.filter((n) => !laid.has(nameById.get(n.id)));
      if (loose.length) {
        const baseX = anchor.length ? Math.min.apply(null, anchor.map((n) => n.x)) : 0;
        const baseY = anchor.length ? Math.max.apply(null, anchor.map((n) => n.y + n.height)) + 120 : 0;
        loose.forEach((n, i) => {
          n.x = baseX + (i % 5) * 280;
          n.y = baseY + Math.floor(i / 5) * 150;
        });
      }
      for (let i = 0; i < ageNotes.length; i++) {
        const nd = nodes.find((x) => nameById.get(x.id) === ageNoteFor[i]);
        if (nd) { ageNotes[i].x = nd.x + 8; ageNotes[i].y = nd.y + 96; }
      }
    }

    const groupNodes = [];
    if (this.settings.showGroups) {
      const nameOfId = new Map();
      for (const [name, id] of idOf) nameOfId.set(id, name);
      const groupByName = new Map(groups.map((g) => [g.name, g]));
      const childrenOf = new Map();
      for (const g of groups) {
        if (!g.parentName) continue;
        if (!childrenOf.has(g.parentName)) childrenOf.set(g.parentName, []);
        childrenOf.get(g.parentName).push(g);
      }
      const depthOf = (g, seen) => {
        let d = 0;
        let cur = g;
        seen = seen || new Set();
        while (cur && cur.parentName && !seen.has(cur.name)) {
          seen.add(cur.name);
          d++;
          cur = groupByName.get(cur.parentName);
        }
        return d;
      };
      const ordered = groups.slice().sort((a, b) => depthOf(a) - depthOf(b));
      const boxMemo = new Map();
      const boxOf = (g) => {
        if (boxMemo.has(g.name)) return boxMemo.get(g.name);
        const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
        const memberSet = g.members.map(norm);
        if (g.leader) memberSet.push(g.leader);
        for (const n of nodes) {
          if (!memberSet.includes(nameOfId.get(n.id))) continue;
          box.minX = Math.min(box.minX, n.x - 30);
          box.minY = Math.min(box.minY, n.y - 30);
          box.maxX = Math.max(box.maxX, n.x + n.width + 30);
          box.maxY = Math.max(box.maxY, n.y + n.height + 60);
        }
        for (const child of childrenOf.get(g.name) || []) {
          const cb = boxOf(child);
          if (cb.minX === Infinity) continue;
          box.minX = Math.min(box.minX, cb.minX - 16);
          box.minY = Math.min(box.minY, cb.minY - 16);
          box.maxX = Math.max(box.maxX, cb.maxX + 16);
          box.maxY = Math.max(box.maxY, cb.maxY + 16);
        }
        boxMemo.set(g.name, box);
        return box;
      };
      for (const g of ordered) {
        const box = boxOf(g);
        if (box.minX === Infinity) continue;
        groupNodes.push({
          id: 'g' + (groupNodes.length + 1),
          type: 'group',
          label: g.name,
          x: box.minX,
          y: box.minY,
          width: box.maxX - box.minX,
          height: box.maxY - box.minY,
          color: groupColor(g.type)
        });
      }
    }
    const allNodes = groupNodes.concat(nodes, ageNotes);
    // 团组关系连线：两端都有团组框才画；缺一端时仍只落在下面的文本标注里。
    // 放在力导向布局之后 push，团组连线不会反过来扰动人物卡片的位置。
    if (this.settings.showGroups && this.settings.showGroupLinkEdges && groupNodes.length) {
      const groupIdOf = new Map(groupNodes.map((n) => [n.label, n.id]));
      const linkSeen = new Set();
      for (const g of groups) {
        const fromId = groupIdOf.get(norm(g.name));
        if (!fromId) continue;
        for (const l of g.links) {
          const toId = groupIdOf.get(norm(l.target));
          if (!toId || toId === fromId) continue;
          const role = norm(l.role);
          const key = fromId + '|' + role + '|' + toId;
          if (linkSeen.has(key)) continue;
          linkSeen.add(key);
          edges.push({
            id: 'ge' + (edges.length + 1),
            fromNode: fromId,
            toNode: toId,
            fromSide: 'right',
            toSide: 'left',
            label: role,
            color: groupLinkTone(role).color
          });
        }
      }
    }
    if (this.settings.showGroups) {
      const notes = [];
      for (const g of groups) {
        for (const l of g.links) notes.push(`[${groupLinkTone(l.role).mark}] ${g.name} —${l.role}→ ${l.target}`);
        if (g.parentName) notes.push(`[谱系] ${g.name} —隶属→ ${g.parentName}`);
      }
      if (notes.length) {
        allNodes.push({
          id: 'gnote',
          type: 'text',
          text: '团组关系\n' + notes.join('\n'),
          x: 0,
          y: -160,
          width: 480,
          height: 40 + notes.length * 22,
          color: '6'
        });
      }
    }

    const path = canvasPathEarly;
    const folder = path.substring(0, path.lastIndexOf('/'));
    if (folder) await this.ensureFolder(folder);
    // 旧版本会把用户指到 .md 的路径直接改写成 canvas JSON，等于毁掉一篇笔记。
    // 这里只允许覆盖 .canvas，其它情况直接报错退出。
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof obsidian.TFolder) {
      new obsidian.Notice(`画布路径是一个文件夹，已停止写入：${path}`);
      return;
    }
    if (existing && !(existing instanceof obsidian.TFile && existing.extension === 'canvas')) {
      new obsidian.Notice(`画布路径已被非画布文件占用，已停止写入：${path}`);
      return;
    }
    const data = JSON.stringify({ nodes: allNodes, edges }, null, 2);
    if (existing) await this.app.vault.modify(existing, data);
    else await this.app.vault.create(path, data);
    new obsidian.Notice(`已刷新画布：${personNames.size} 个人物 / ${edges.length} 条关系 / ${groupNodes.length} 个团组 → ${path}${sliceTag ? '（' + sliceTag + '切片）' : ''}`);
    const leaf = this.app.workspace.getLeaf(true);
    const opened = this.app.vault.getAbstractFileByPath(path);
    if (opened && leaf) await leaf.openFile(opened);
  }

  async exportGraphSvg() {
    const { records } = await this.collect();
    const nameSet = new Set(records.map((r) => r.file.basename));
    const names = [];
    const seen = new Set();
    const edges = [];
    for (const rec of records) {
      const from = rec.file.basename;
      for (const rel of rec.rels) {
        if (!nameSet.has(rel.target)) continue;
        if (!seen.has(from)) { seen.add(from); names.push(from); }
        if (!seen.has(rel.target)) { seen.add(rel.target); names.push(rel.target); }
        edges.push({ from, to: rel.target, label: rel.role });
      }
    }
    if (!names.length) { new obsidian.Notice('没有可导出的关系'); return; }
    const pos = this.layoutForce(names, edges);
    let maxX = 0;
    let maxY = 0;
    for (const p of pos.values()) { maxX = Math.max(maxX, p.x + 240); maxY = Math.max(maxY, p.y + 90); }
    const W = maxX + 60;
    const H = maxY + 60;
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const parts = [];
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="sans-serif">`);
    parts.push('<rect width="100%" height="100%" fill="#f7f4ec"/>');
    for (const e of edges) {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) continue;
      const ax = a.x + 120;
      const ay = a.y + 45;
      const bx = b.x + 120;
      const by = b.y + 45;
      parts.push(`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#8c8172" stroke-width="1.2"/>`);
      parts.push(`<text x="${(ax + bx) / 2}" y="${(ay + by) / 2 - 4}" font-size="11" fill="#6b6257" text-anchor="middle">${esc(e.label)}</text>`);
    }
    for (const name of names) {
      const p = pos.get(name);
      parts.push(`<rect x="${p.x}" y="${p.y}" width="240" height="90" rx="8" fill="#fffdf8" stroke="#c9c1b1"/>`);
      parts.push(`<text x="${p.x + 120}" y="${p.y + 54}" font-size="16" fill="#1f1b16" text-anchor="middle">${esc(name)}</text>`);
    }
    parts.push('</svg>');
    const folder = '人物关系助手/导出';
    await this.ensureFolder(folder);
    const path = folder + '/人物关系图.svg';
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing) await this.app.vault.modify(existing, parts.join('\n'));
    else await this.app.vault.create(path, parts.join('\n'));
    new obsidian.Notice(`已导出 SVG：${names.length} 人 / ${edges.length} 条关系 → ${path}`);
  }

  // 人物 × 关系类型矩阵：一行一个人，一列一种关系；列序可在设置里指定。
  async exportRelationMatrixCsv() {
    const { records } = await this.collect();
    const columnOf = matrixColumnOf;
    const roleCount = new Map();
    for (const rec of records) {
      for (const rel of rec.rels) {
        const col = columnOf(rel.role);
        roleCount.set(col, (roleCount.get(col) || 0) + 1);
      }
    }
    if (!roleCount.size) { new obsidian.Notice('没有可导出的关系'); return; }
    const wanted = String(this.settings.matrixColumns || '')
      .split(/[,，、\s]+/).map((s) => s.trim()).filter(Boolean);
    const columns = [];
    for (const entry of wanted) {
      const col = columnOf(entry);
      if (roleCount.has(col) && !columns.includes(col)) columns.push(col);
    }
    const rest = Array.from(roleCount.keys())
      .filter((role) => !columns.includes(role))
      .sort((a, b) => (roleCount.get(b) - roleCount.get(a)) || a.localeCompare(b, 'zh'));
    columns.push(...rest);
    const rows = [];
    for (const rec of records) {
      const cellMap = new Map();
      for (const rel of rec.rels) {
        const col = columnOf(rel.role);
        if (!cellMap.has(col)) cellMap.set(col, []);
        const list = cellMap.get(col);
        const label = matrixLabel(rel.target, rel.role);
        // 可选「程度/强度」：读者初筛的出现次数或手写 intensity，写在称呼后面，不新增列。
        const tag = rel.intensity ? `${label}（${rel.intensity}）` : label;
        if (!list.includes(tag)) list.push(tag);
      }
      let filled = 0;
      let total = 0;
      for (const role of columns) {
        if (!cellMap.has(role)) continue;
        filled++;
        total += cellMap.get(role).length;
      }
      const fm = (this.app.metadataCache.getFileCache(rec.file) || {}).frontmatter || {};
      const identity = norm(fm.identity || fm.身份 || fm.角色定位 || '');
      const job = norm(fm.job || fm.职业 || fm.occupation || '');
      const age = this.ageOfRecord(rec);
      rows.push({
        name: rec.file.basename,
        identity,
        job,
        age: age == null ? '' : age + ' 岁',
        cellMap,
        filled,
        total
      });
    }
    rows.sort((a, b) => (b.filled - a.filled) || (b.total - a.total) || a.name.localeCompare(b.name, 'zh'));
    const hasAge = rows.some((row) => row.age);
    const table = [['人物', '身份', '职业', ...(hasAge ? ['年龄'] : []), ...columns, '关系数']];
    for (const row of rows) {
      table.push([row.name, row.identity, row.job, ...(hasAge ? [row.age] : []),
        ...columns.map((role) => (row.cellMap.get(role) || []).join('、')), String(row.total)]);
    }
    const csv = '\ufeff' + table.map((r) => r.map((v) => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n') + '\r\n';
    const folder = '人物关系助手/导出';
    await this.ensureFolder(folder);
    const path = folder + '/关系矩阵.csv';
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing) await this.app.vault.modify(existing, csv);
    else await this.app.vault.create(path, csv);
    new obsidian.Notice(`已导出矩阵：${rows.length} 人 × ${columns.length} 类关系 → ${path}`);
  }

  async exportRelationsCsv() {
    const { records } = await this.collect();
    // 可选字段按需加列：一条都没写时导出的 CSV 与旧版逐列一致。
    const fields = { '程度': 'intensity', '起始': 'since', '终止': 'until', '缘由': 'cause', '态势': 'stance' };
    const active = Object.keys(fields).filter((label) =>
      records.some((rec) => rec.rels.some((r) => r[fields[label]])));
    const rows = [['人物', '称呼', '对象', '状态', ...active]];
    let count = 0;
    for (const rec of records) {
      for (const rel of rec.rels) {
        rows.push([rec.file.basename, rel.role, rel.target, rel.certainty || '确定',
          ...active.map((label) => rel[fields[label]] || '')]);
        count++;
      }
    }
    if (!count) { new obsidian.Notice('没有可导出的关系'); return; }
    const csv = '\ufeff' + rows.map((r) => r.map((v) => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n') + '\r\n';
    const folder = '人物关系助手/导出';
    await this.ensureFolder(folder);
    const path = folder + '/关系表.csv';
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing) await this.app.vault.modify(existing, csv);
    else await this.app.vault.create(path, csv);
    new obsidian.Notice(`已导出 CSV：${count} 条关系 → ${path}`);
  }

  // 称呼表单独导出：称呼属于「一端 × 情境」，与关系边不是同一张表。
  async exportAddressCsv() {
    const { addresses } = await this.collect();
    if (!addresses.length) {
      new obsidian.Notice('没有找到称呼表（人物笔记 frontmatter 的 address 字段）');
      return;
    }
    const rows = [['称呼方', '对象', '称呼', '情境', '所在笔记']];
    for (const a of addresses) rows.push([a.by, a.to, a.term, a.context, a.owner]);
    const csv = '\ufeff' + rows.map((r) => r.map((v) => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n') + '\r\n';
    const folder = '人物关系助手/导出';
    await this.ensureFolder(folder);
    const path = folder + '/称呼表.csv';
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing) await this.app.vault.modify(existing, csv);
    else await this.app.vault.create(path, csv);
    new obsidian.Notice(`已导出称呼表：${addresses.length} 条 → ${path}`);
  }

  async resetLayout() {
    this.settings.graphPositions = {};
    await this.saveSettings();
    await this.buildCanvas({ fresh: true });
    new obsidian.Notice('已清除手动布局，按自动布局重新生成');
  }

  // 读旧画布里的 file 节点坐标：重新生成时按路径复用，保留手动拖过的位置。
  async readCanvasPositions(path) {
    const map = new Map();
    try {
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof obsidian.TFile) || f.extension !== 'canvas') return map;
      const raw = await this.app.vault.read(f);
      const data = JSON.parse(raw);
      for (const n of data.nodes || []) {
        if (n && n.type === 'file' && typeof n.file === 'string') {
          map.set(n.file, { x: Number(n.x) || 0, y: Number(n.y) || 0 });
        }
      }
    } catch (e) { /* 旧画布损坏就当没有布局 */ }
    return map;
  }

  // 简单力导向布局（确定性，无随机数）：斥力 + 边的弹簧，最后落到 10px 网格。
  layoutForce(names, links) {
    const n = names.length;
    if (n < 2) return new Map(names.map((name) => [name, { x: 0, y: 0 }]));
    const W = 1400;
    const H = 1000;
    const pos = names.map((name, i) => {
      const a = (Math.PI * 2 * i) / n;
      return { name, x: W / 2 + Math.cos(a) * 420, y: H / 2 + Math.sin(a) * 320 };
    });
    const idx = new Map(pos.map((p, i) => [p.name, i]));
    const edges = links
      .map((l) => [idx.get(l.from), idx.get(l.to)])
      .filter(([a, b]) => a != null && b != null && a !== b);
    const k = Math.sqrt((W * H) / n) * 0.85;
    for (let iter = 0; iter < 140; iter++) {
      const disp = pos.map(() => ({ x: 0, y: 0 }));
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const dx = pos[i].x - pos[j].x;
          const dy = pos[i].y - pos[j].y;
          const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          const f = (k * k) / d;
          disp[i].x += (dx / d) * f;
          disp[i].y += (dy / d) * f;
          disp[j].x -= (dx / d) * f;
          disp[j].y -= (dy / d) * f;
        }
      }
      for (const [a, b] of edges) {
        const dx = pos[a].x - pos[b].x;
        const dy = pos[a].y - pos[b].y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = (d * d) / k;
        disp[a].x -= (dx / d) * f;
        disp[a].y -= (dy / d) * f;
        disp[b].x += (dx / d) * f;
        disp[b].y += (dy / d) * f;
      }
      const temp = 60 * (1 - iter / 140) + 2;
      for (let i = 0; i < n; i++) {
        const len = Math.sqrt(disp[i].x * disp[i].x + disp[i].y * disp[i].y) || 1;
        pos[i].x += (disp[i].x / len) * Math.min(len, temp);
        pos[i].y += (disp[i].y / len) * Math.min(len, temp);
      }
    }
    // 力导向把人物当质点算，画布卡片实际是 240×90：密集人物会叠在一起看不清。
    // 迭代做矩形排斥，把重叠的卡片沿位移较小的轴推开，直到互不重叠（带 36×30 间距）。
    const cardW = 240, cardH = 90, gapX = 36, gapY = 30;
    for (let iter = 0; iter < 80; iter++) {
      let moved = false;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = pos[i], b = pos[j];
          const ox = Math.min(a.x + cardW + gapX, b.x + cardW + gapX) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + cardH + gapY, b.y + cardH + gapY) - Math.max(a.y, b.y);
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          if (ox < oy) {
            const s = ox / 2 + 0.01;
            if (a.x + cardW / 2 <= b.x + cardW / 2) { a.x -= s; b.x += s; } else { a.x += s; b.x -= s; }
          } else {
            const s = oy / 2 + 0.01;
            if (a.y + cardH / 2 <= b.y + cardH / 2) { a.y -= s; b.y += s; } else { a.y += s; b.y -= s; }
          }
        }
      }
      if (!moved) break;
    }
    const minX = Math.min.apply(null, pos.map((p) => p.x));
    const minY = Math.min.apply(null, pos.map((p) => p.y));
    const out = new Map();
    for (const p of pos) {
      out.set(p.name, {
        x: Math.round((p.x - minX + 40) / 10) * 10,
        y: Math.round((p.y - minY + 40) / 10) * 10
      });
    }
    return out;
  }

  // character-graph 代码块：支持 depth / height / groups 三个选项。
  parseGraphOptions(source) {
    const opts = { depth: 1, height: 360 };
    for (const raw of String(source || '').split(/\r?\n/)) {
      const m = raw.trim().match(/^([A-Za-z-]+)\s*[:：]\s*(.+)$/);
      if (!m) continue;
      const key = m[1].toLowerCase();
      const value = m[2].trim();
      if (key === 'depth') opts.depth = value === 'all' ? 9 : Math.max(0, Math.min(9, Number(value) || 1));
      if (key === 'height') opts.height = Math.max(220, Math.min(1200, Number(String(value).replace(/px$/i, '')) || 360));
    }
    return opts;
  }

  // 取焦点人物 depth 跳内的节点与边。
  async computeGraphData(focus, depth) {
    const { records, nameToFile } = await this.collect();
    const allEdges = [];
    for (const rec of records) {
      for (const rel of rec.rels) {
        if (!nameToFile.has(rel.target)) continue;
        allEdges.push({ from: rec.file.basename, to: rel.target, label: rel.role });
      }
    }
    if (!focus) return { names: [], edges: [] };
    const adj = new Map();
    for (const e of allEdges) {
      if (!adj.has(e.from)) adj.set(e.from, []);
      if (!adj.has(e.to)) adj.set(e.to, []);
      adj.get(e.from).push(e.to);
      adj.get(e.to).push(e.from);
    }
    const seen = new Set([focus]);
    let frontier = [focus];
    for (let d = 0; d < (depth || 1); d++) {
      const next = [];
      for (const cur of frontier) {
        for (const nb of adj.get(cur) || []) {
          if (seen.has(nb)) continue;
          seen.add(nb);
          next.push(nb);
        }
      }
      frontier = next;
    }
    return {
      names: Array.from(seen),
      edges: allEdges.filter((e) => seen.has(e.from) && seen.has(e.to))
    };
  }

  // 环形布局；已保存的坐标优先。
  layoutGraph(names, focus, edges, saved, height) {
    const W = 640;
    const cx = W / 2;
    const cy = height / 2;
    const pos = new Map();
    const adj = new Map(names.map((n) => [n, []]));
    for (const e of edges) {
      if (!adj.has(e.from) || !adj.has(e.to)) continue;
      adj.get(e.from).push(e.to);
      adj.get(e.to).push(e.from);
    }
    const level = new Map([[focus, 0]]);
    const queue = [focus];
    while (queue.length) {
      const cur = queue.shift();
      for (const nb of adj.get(cur) || []) {
        if (level.has(nb)) continue;
        level.set(nb, (level.get(cur) || 0) + 1);
        queue.push(nb);
      }
    }
    const rings = new Map();
    for (const n of names) {
      const d = level.has(n) ? level.get(n) : 1;
      if (!rings.has(d)) rings.set(d, []);
      rings.get(d).push(n);
    }
    const r0 = Math.min(150, height * 0.32);
    for (const [d, list] of rings) {
      if (d === 0) {
        for (const n of list) pos.set(n, { x: cx - 42, y: cy - 14 });
        continue;
      }
      const r = r0 + (d - 1) * 110;
      list.forEach((n, i) => {
        const a = (Math.PI * 2 * i) / list.length - Math.PI / 2;
        pos.set(n, { x: cx + Math.cos(a) * r - 42, y: cy + Math.sin(a) * r - 14 });
      });
    }
    for (const n of Object.keys(saved || {})) {
      if (!pos.has(n)) continue;
      const p = saved[n] || {};
      pos.set(n, { x: Number(p.x) || 0, y: Number(p.y) || 0 });
    }
    return pos;
  }

  async renderInlineGraph(el, source, ctx) {
    const opts = this.parseGraphOptions(source);
    const focus = ctx && ctx.sourcePath ? ctx.sourcePath.split('/').pop().replace(/\.md$/i, '') : '';
    const { names, edges } = await this.computeGraphData(focus, opts.depth);
    if (!el.isConnected) return;
    const wrap = el.createEl('div', { cls: 'crg-wrap' });
    wrap.style.height = opts.height + 'px';
    if (!names.length) {
      wrap.createEl('div', { cls: 'crg-empty', text: '当前笔记没有可显示的关系' });
      return;
    }
    const pos = this.layoutGraph(names, focus, edges, this.settings.graphPositions || {}, opts.height);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'crg-svg');
    wrap.appendChild(svg);
    const links = [];
    for (const e of edges) {
      if (!pos.has(e.from) || !pos.has(e.to)) continue;
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('class', 'crg-edge');
      const label = document.createElementNS(ns, 'text');
      label.setAttribute('class', 'crg-edge-label');
      label.textContent = e.label;
      svg.appendChild(line);
      svg.appendChild(label);
      links.push({ e, line, label });
    }
    const nodeEls = new Map();
    const drawEdges = () => {
      for (const { e, line, label } of links) {
        const a = nodeEls.get(e.from);
        const b = nodeEls.get(e.to);
        if (!a || !b) continue;
        const ax = (parseFloat(a.style.left) || 0) + (a.offsetWidth || 84) / 2;
        const ay = (parseFloat(a.style.top) || 0) + (a.offsetHeight || 28) / 2;
        const bx = (parseFloat(b.style.left) || 0) + (b.offsetWidth || 84) / 2;
        const by = (parseFloat(b.style.top) || 0) + (b.offsetHeight || 28) / 2;
        line.setAttribute('x1', String(ax));
        line.setAttribute('y1', String(ay));
        line.setAttribute('x2', String(bx));
        line.setAttribute('y2', String(by));
        label.setAttribute('x', String((ax + bx) / 2));
        label.setAttribute('y', String((ay + by) / 2 - 4));
      }
    };
    for (const name of names) {
      const p = pos.get(name) || { x: 0, y: 0 };
      const node = wrap.createEl('div', { cls: 'crg-node', text: name });
      node.style.left = p.x + 'px';
      node.style.top = p.y + 'px';
      nodeEls.set(name, node);
      let dragging = false;
      let moved = false;
      let sx = 0;
      let sy = 0;
      let ox = 0;
      let oy = 0;
      node.addEventListener('pointerdown', (ev) => {
        dragging = true;
        moved = false;
        sx = ev.clientX;
        sy = ev.clientY;
        ox = parseFloat(node.style.left) || 0;
        oy = parseFloat(node.style.top) || 0;
        if (node.setPointerCapture) node.setPointerCapture(ev.pointerId);
        node.addClass('crg-drag');
        ev.preventDefault();
      });
      node.addEventListener('pointermove', (ev) => {
        if (!dragging) return;
        const dx = ev.clientX - sx;
        const dy = ev.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        node.style.left = (ox + dx) + 'px';
        node.style.top = (oy + dy) + 'px';
        drawEdges();
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        node.removeClass('crg-drag');
        const x = parseFloat(node.style.left) || 0;
        const y = parseFloat(node.style.top) || 0;
        this.settings.graphPositions = this.settings.graphPositions || {};
        this.settings.graphPositions[name] = { x, y };
        this.saveSettings();
      };
      node.addEventListener('pointerup', endDrag);
      node.addEventListener('pointercancel', endDrag);
      node.addEventListener('click', () => {
        if (moved) { moved = false; return; }
        const target = this.app.metadataCache.getFirstLinkpathDest(name, '');
        if (target) this.app.workspace.getLeaf(true).openFile(target);
      });
    }
    drawEdges();
  }

  async insertTemplate(file) {
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      if (!Array.isArray(fm.relations)) fm.relations = [];
      if (fm.relations.length) return;
      fm.relations.push({ target: '对方姓名', role: '关系称呼', reverse: '反向称呼', certainty: '确定' });
    });
    new obsidian.Notice('已插入 relations 模板，请把「对方姓名 / 关系称呼 / 反向称呼」改成实际内容');
  }

  async insertGroupTemplate(file) {
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      if (!Array.isArray(fm.groups)) fm.groups = [];
      if (fm.groups.length) return;
      fm.groups.push({ type: '家庭', members: ['父亲姓名', '母亲姓名', '孩子姓名'] });
    });
    new obsidian.Notice('已插入 groups 模板，成员名请改成实际姓名；团组名会自动生成');
  }

  async activateView() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
    if (leaves.length) {
      await this.app.workspace.revealLeaf(leaves[0]);
      return;
    }
    const leaf = this.app.workspace.getRightLeaf(false);
    if (leaf) {
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
    }
  }
}

class RoleModal extends obsidian.Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h2', { text: '你想用哪种方式？' });
    contentEl.createEl('p', { text: '读者：把小说拖进来，机器初筛关系图，再逐条修改。作者：用按钮写人物、团组和年龄，随时出图。' });
    const row = contentEl.createEl('div', { cls: 'role-row' });
    const reader = row.createEl('button', { cls: 'role-btn', text: '我是读者 · 拖小说出关系图' });
    reader.addEventListener('click', async () => {
      await this.plugin.setRole('读者');
      this.close();
      await this.plugin.activateReaderView();
    });
    const author = row.createEl('button', { cls: 'role-btn', text: '我是作者 · 写设定并出图' });
    author.addEventListener('click', async () => {
      await this.plugin.setRole('作者');
      this.close();
      await this.plugin.activateAuthorView();
    });
    contentEl.createEl('p', { text: '以后可在命令面板执行「重新选择读者/作者」切换。' });
  }
  onClose() { this.contentEl.empty(); }
}

class CheckModal extends obsidian.Modal {
  constructor(app, summary, issues) {
    super(app);
    this.summary = summary;
    this.issues = issues;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h2', { text: '人物关系检查' });
    contentEl.createEl('p', { text: this.summary });
    if (!this.issues.length) {
      contentEl.createEl('p', { text: '未发现问题，所有关系双向一致。' });
      return;
    }
    const groups = [
      { label: '错误', level: 'error' },
      { label: '提醒', level: 'warn' },
      { label: '信息', level: 'info' }
    ];
    for (const g of groups) {
      const list = this.issues.filter((x) => x.level === g.level);
      if (!list.length) continue;
      contentEl.createEl('h3', { text: `${g.label}（${list.length}）` });
      const ul = contentEl.createEl('ul');
      for (const it of list) {
        const li = ul.createEl('li');
        li.createEl('b', { text: it.who + '：' });
        li.appendText(it.text);
      }
    }
    contentEl.createEl('p', {
      cls: 'check-hint',
      text: '以上只是检查结果，不会自动修改笔记。年龄与时间事件类条目仅作提醒，可自行决定是否改动。'
    });
  }
  onClose() {
    this.contentEl.empty();
  }
}

class TimelineModal extends obsidian.Modal {
  constructor(app, title, headers, rows, subtitle) {
    super(app);
    this.titleText = title;
    this.headers = headers;
    this.rows = rows;
    this.subtitle = subtitle;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h2', { text: this.titleText });
    if (this.subtitle) {
      for (const line of this.subtitle.split('\n')) contentEl.createEl('p', { text: line });
    }
    if (!this.rows.length) {
      contentEl.createEl('p', { text: '暂无时间轴事件。用命令「插入年龄模板」开始。' });
      return;
    }
    const table = contentEl.createEl('table');
    const head = table.createEl('thead').createEl('tr');
    for (const h of this.headers) head.createEl('th', { text: h });
    const body = table.createEl('tbody');
    for (const row of this.rows) {
      const tr = body.createEl('tr');
      for (const cell of row) tr.createEl('td', { text: cell == null ? '' : String(cell) });
    }
  }
  onClose() {
    this.contentEl.empty();
  }
}

class YearModal extends obsidian.Modal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h2', { text: '按年份看年龄' });
    contentEl.createEl('p', { text: '输入故事中的年份（如 2010），查看所有人当时的年龄。' });
    const input = contentEl.createEl('input', { type: 'text', cls: 'ca-input-full', placeholder: '例如 2010' });
    const btn = contentEl.createEl('button', { text: '查看' });
    btn.addEventListener('click', async () => {
      await this.onSubmit(input.value);
      this.close();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        btn.click();
      }
    });
    input.focus();
  }
  onClose() {
    this.contentEl.empty();
  }
}

class RelationView extends obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return '人物关系速查'; }
  getIcon() { return 'network'; }
  async onOpen() {
    this.contentEl.addClass('character-relation-view');
    this.refresh = this.refresh.bind(this);
    this.registerEvent(this.app.workspace.on('active-leaf-change', this.refresh));
    await this.refresh();
  }
  async refresh() {
    const el = this.contentEl;
    el.empty();
    el.createEl('h3', { text: '人物关系速查' });
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== 'md') {
      el.createEl('p', { text: '打开一篇人物笔记查看其关系。' });
      return;
    }
    const { records, groups, nameToFile } = await this.plugin.collect();
    const rec = records.find((r) => r.file.path === file.path);
    if (!rec) {
      el.createEl('p', { text: '当前笔记不在扫描文件夹内。' });
      return;
    }
    el.createEl('h4', { text: file.basename });
    if (!rec.rels.length) {
      el.createEl('p', { text: '暂无关系声明。用命令「插入声明模板」开始。' });
    } else {
      const table = el.createEl('table');
      const thead = table.createEl('thead');
      const hrow = thead.createEl('tr');
      for (const t of ['关系', '人物', '状态']) hrow.createEl('th', { text: t });
      const tbody = table.createEl('tbody');
      for (const rel of rec.rels) {
        const tr = tbody.createEl('tr');
        tr.createEl('td', { text: rel.role });
        const td = tr.createEl('td');
        const link = td.createEl('a', { text: rel.target, href: '#' });
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const target = nameToFile.get(rel.target);
          if (target) this.app.workspace.getLeaf(true).openFile(target);
          else new obsidian.Notice('未找到人物笔记：' + rel.target);
        });
        tr.createEl('td', { text: rel.certainty || '确定' });
      }
    }
    const a = rec.age;
    if (a.birth || a.events.length) {
      el.createEl('h4', { text: '年龄与时间轴' });
      el.createEl('p', { text: `出生：${a.birth ? a.birth + ' 年' : '未记录'}　算法：${a.mode}` });
      const ageTable = el.createEl('table');
      const ageHead = ageTable.createEl('thead').createEl('tr');
      for (const t of ['年份', '事件', '年龄']) ageHead.createEl('th', { text: t });
      const ageBody = ageTable.createEl('tbody');
      if (a.birth) {
        const tr = ageBody.createEl('tr');
        tr.createEl('td', { text: String(a.birth) });
        tr.createEl('td', { text: '出生' });
        tr.createEl('td', { text: '0 岁' });
      }
      for (const e of a.events) {
        const tr = ageBody.createEl('tr');
        tr.createEl('td', { text: String(e.year) });
        tr.createEl('td', { text: e.event + (e.note ? '（' + e.note + '）' : '') });
        tr.createEl('td', { text: this.plugin.ageAtFor(rec, e.year) });
      }
    }
    const myGroups = groups.filter((g) => g.members.map(norm).includes(file.basename));
    if (myGroups.length) {
      el.createEl('h4', { text: '所属团组' });
      const ul = el.createEl('ul');
      for (const g of myGroups) {
        ul.createEl('li', { text: `${g.name}（${g.type}，${g.members.length} 人）` });
      }
    }
    el.createEl('p', { text: '提示：frontmatter 里写 relations / groups 最可靠。' });
  }
}

class AuthorView extends obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() { return AUTHOR_VIEW_TYPE; }
  getDisplayText() { return '作者工作台'; }
  getIcon() { return 'layout-dashboard'; }
  async onOpen() {
    this.contentEl.addClass('character-author-view');
    this.refresh = this.refresh.bind(this);
    this.registerEvent(this.app.workspace.on('active-leaf-change', this.refresh));
    await this.refresh();
  }
  async refresh() {
    const el = this.contentEl;
    el.empty();
    el.createEl('h2', { text: '小说作者工作台' });
    el.createEl('p', { cls: 'ca-lead', text: '年龄、事件、事件年龄都是可选项。点按钮即可插入模板或执行操作，不用记命令。' });

    const file = this.app.workspace.getActiveFile();
    const bar = el.createEl('div', { cls: 'ca-status' });
    bar.createEl('span', {
      text: file && file.extension === 'md' ? `当前笔记：${file.basename}` : '当前：未打开笔记（插入类按钮需先打开人物笔记）'
    });
    let records = [];
    let groups = [];
    try {
      const data = await this.plugin.collect();
      records = data.records;
      groups = data.groups;
    } catch (e) {
      records = [];
      groups = [];
    }
    const eventCount = records.reduce((n, r) => n + ((r.age && r.age.events.length) || 0), 0);
    const withBirth = records.filter((r) => r.age && r.age.birth).length;
    bar.createEl('span', {
      text: `扫描：${records.length} 人 / ${groups.length} 团组 / ${withBirth} 篇有出生年 / ${eventCount} 个事件`
    });

    const section = (title, hint, keys) => {
      const box = el.createEl('div', { cls: 'ca-section' });
      box.createEl('h3', { text: title });
      if (hint) box.createEl('p', { cls: 'ca-hint', text: hint });
      const row = box.createEl('div', { cls: 'ca-row' });
      for (const key of keys) {
        const btn = row.createEl('button', { cls: 'ca-btn', text: ACTION_META[key] });
        btn.addEventListener('click', async () => {
          await this.plugin.runAction(key);
          await this.refresh();
        });
      }
    };

    section('一、写人物与关系', '模板插入到当前笔记正文，再改成实际姓名。', ['relation', 'group', 'family', 'mansion', 'groupLink']);
    section('二、年龄与事件（全部可选）', '只写出生年、只写事件、或事件带年龄都可以，不填也不报错。', ['birth', 'event', 'eventAge', 'ageTemplate']);
    section('三、检查与补全', '写完先检查，再决定是否补全反向或上下级。', ['check', 'checkAge', 'reverse', 'leader']);
    section('四、查看', '速查当前人物关系与年龄，或按年份看所有人。', ['ageQuick', 'year', 'view']);
    section('五、出图', '生成的画布会覆盖同路径旧文件。', ['canvas', 'timeline']);
  }
}

class ReaderView extends obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.state = {
      book: '', text: '', people: [], rels: [], reminders: [],
      groups: [], groupLinks: [], groupLinksOn: false
    };
  }
  getViewType() { return READER_VIEW_TYPE; }
  getDisplayText() { return '读者 · 小说关系图'; }
  getIcon() { return 'book-open'; }

  async onOpen() {
    this.contentEl.addClass('character-reader-view');
    await this.refresh();
  }

  async loadFile(file) {
    let text = '';
    try {
      text = await decodeFileText(file);
    } catch (e) {
      const msg = e && e.message;
      if (msg === 'DOC_LEGACY') {
        new obsidian.Notice('旧版 .doc 不支持，请在 Word 里另存为 .docx 再拖入');
      } else if (msg === 'DOCX_PARSE_FAILED') {
        new obsidian.Notice('这个 .docx 解析失败：可能在 Word 里设了密码，或文件已损坏');
      } else {
        new obsidian.Notice('读取文件失败：' + (msg || e));
      }
      return;
    }
    this.state.text = text;
    this.state.book = file.name.replace(/\.(md|txt|text|docx)$/i, '');
    const result = this.plugin.extractFromText(this.state.text);
    this.state.people = result.people.map((p) => Object.assign({}, p, { keep: true }));
    this.state.rels = result.rels.map((r) => Object.assign({}, r, { keep: true }));
    this.state.reminders = result.reminders || [];
    this.state.groups = [];
    this.state.groupLinks = [];
    await this.refresh();
  }

  async refresh() {
    const el = this.contentEl;
    el.empty();
    const top = el.createEl('div', { cls: 'reader-top' });
    top.createEl('h2', { text: '读者 · 小说关系图' });
    const sw = top.createEl('button', { cls: 'ca-btn', text: '切换到作者工作台' });
    sw.addEventListener('click', async () => {
      await this.plugin.setRole('作者');
      await this.plugin.activateAuthorView();
    });
    top.createEl('p', { cls: 'reader-hint', text: '拖入小说 → 机器初筛人物与称呼 → 你逐条确认或修改 → 生成关系图。初筛只是候选，不代表定论。' });

    const zone = el.createEl('div', { cls: 'reader-drop' });
    zone.createEl('div', { text: '把 .md / .txt / .docx 小说文件拖到这里' });
    const pick = zone.createEl('button', { cls: 'ca-btn', text: '或点击选择文件' });
    const input = zone.createEl('input', { type: 'file', cls: 'reader-file' });
    input.accept = '.md,.txt,.text,.docx';
    pick.addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
      if (input.files && input.files[0]) this.loadFile(input.files[0]);
    });
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.addClass('dragging'); });
    zone.addEventListener('dragleave', () => zone.removeClass('dragging'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.removeClass('dragging');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) this.loadFile(f);
    });

    if (!this.state.text) return;
    el.createEl('p', {
      text: `已载入：${this.state.book}（${this.state.text.length} 字）　初筛 ${this.state.people.length} 人 / ${this.state.rels.length} 条候选关系`
    });

    const bar = el.createEl('div', { cls: 'ca-row' });
    const clearAll = bar.createEl('button', { cls: 'ca-btn', text: '清除本次载入' });
    clearAll.addEventListener('click', async () => {
      this.state = {
      book: '', text: '', people: [], rels: [], reminders: [],
      groups: [], groupLinks: [], groupLinksOn: false
    };
      await this.refresh();
    });
    const reRun = bar.createEl('button', { cls: 'ca-btn', text: '重新初筛' });
    reRun.addEventListener('click', async () => {
      const result = this.plugin.extractFromText(this.state.text);
      this.state.people = result.people.map((p) => Object.assign({}, p, { keep: true }));
      this.state.rels = result.rels.map((r) => Object.assign({}, r, { keep: true }));
      this.state.reminders = result.reminders || [];
      await this.refresh();
    });
    const addP = bar.createEl('button', { cls: 'ca-btn', text: '添加人物' });
    addP.addEventListener('click', () => {
      if (this.state.people.length >= READER_MAX_PEOPLE) {
        new obsidian.Notice(`最多 ${READER_MAX_PEOPLE} 个人物，其余不计入；可先删除或取消勾选再添加`);
        return;
      }
      this.state.people.push({ name: '新人物', count: 1, keep: true });
      redrawAll();
    });
    const addR = bar.createEl('button', { cls: 'ca-btn', text: '添加关系' });
    addR.addEventListener('click', () => {
      const names = keptNames();
      this.state.rels.push({
        from: names[0] || '', role: '朋友', to: names[1] || names[0] || '',
        evidence: '手动添加', keep: true
      });
      redrawAll();
    });
    const save = bar.createEl('button', { cls: 'ca-btn', text: '生成关系图' });
    save.addEventListener('click', async () => {
      const seen = new Set();
      const people = [];
      for (const p of this.state.people) {
        const name = norm(p.name);
        if (!p.keep || !name || seen.has(name)) continue;
        seen.add(name);
        people.push({ name, count: p.count });
      }
      const peopleNames = new Set(people.map((p) => p.name));
      const rels = this.state.rels
        .filter((r) => r.keep && norm(r.from) && norm(r.to) && norm(r.role)
          && peopleNames.has(norm(r.from)) && peopleNames.has(norm(r.to)))
        .map((r) => ({ from: norm(r.from), role: norm(r.role), to: norm(r.to) }));
      if (!people.length) {
        new obsidian.Notice('至少保留一个人物');
        return;
      }
      const gl = this.state.groupLinksOn
        ? this.state.groupLinks
          .filter((l) => l.keep && norm(l.from) && norm(l.to) && norm(l.role))
          .map((l) => ({ from: norm(l.from), role: norm(l.role), to: norm(l.to) }))
        : [];
      const gmap = new Map();
      if (this.state.groupLinksOn) {
        for (const g of this.state.groups || []) {
          const name = norm(g.name);
          if (name && !gmap.has(name)) {
            gmap.set(name, { name, members: (g.members || []).map(norm).filter(Boolean), links: [] });
          }
        }
        for (const l of gl) {
          if (!gmap.has(l.from)) gmap.set(l.from, { name: l.from, members: [], links: [] });
          gmap.get(l.from).links.push({ target: l.to, role: l.role });
        }
      }
      await this.plugin.saveReaderResult(this.state.book, people, rels, Array.from(gmap.values()), gl);
    });

    // 三个独立容器：勾选人物后只重绘受影响的部分，不会让正在编辑的输入框失焦。
    const matrixHost = el.createEl('div');
    const peopleHost = el.createEl('div');
    const relsHost = el.createEl('div');
    const groupHost = el.createEl('div');

    const keptNames = () => this.state.people
      .filter((p) => p.keep).map((p) => norm(p.name)).filter(Boolean);

    // 取消勾选人物时，牵连的关系一并停用；重新勾选只恢复这类「自动停用」的，
    // 读者手动取消过的关系不会被悄悄改回来。
    const syncRelations = () => {
      const kept = new Set(keptNames());
      for (const r of this.state.rels) {
        const involved = kept.has(norm(r.from)) && kept.has(norm(r.to));
        if (!involved && r.keep) { r.keep = false; r._autoOff = true; }
        else if (involved && r._autoOff) { r.keep = true; r._autoOff = false; }
      }
    };

    let countHint = null;
    let syncMaster = () => {};
    let renderMatrix = () => {};
    let renderPeople = () => {};
    let renderRels = () => {};
    let renderGroups = () => {};
    const redrawLinked = () => { renderMatrix(); renderRels(); syncMaster(); };
    const redrawAll = () => { renderPeople(); renderMatrix(); renderRels(); renderGroups(); };

    // 关系矩阵（人物 × 人物）：行与列都是勾选保留的人物，交叉点直接写两人的关系词。
    renderMatrix = () => {
      matrixHost.empty();
      const keptPeople = this.state.people.filter((p) => p.keep && norm(p.name));
      const keptRels = this.state.rels.filter((r) => r.keep);
      if (!keptPeople.length || !keptRels.length) return;
      const names = keptPeople.map((p) => norm(p.name));
      const nameSet = new Set(names);
      const rels = keptRels.filter((r) => nameSet.has(norm(r.from)) && nameSet.has(norm(r.to)));
      if (!rels.length) return;
      matrixHost.createEl('h3', { text: '人物 × 人物矩阵' });
      matrixHost.createEl('p', {
        cls: 'reader-hint',
        text: '行与列都是勾选保留的人物（按出现次数排），交叉点直接写两人的关系词：双向称呼会合成类别词（丈夫 / 妻子 → 夫妻，父亲 / 儿子 → 父子，姐姐 / 弟弟 → 姐弟，表哥 / 表妹 → 表亲），归不了的保留原词并用「、」分隔；空白表示还没抽到关系，「—」是本人。格子底色按亲疏分 5 级：颜色越深越亲，一格多种关系时取最亲的一级。点击任一有关系的格子，会高亮所有同一关系词的格子与涉及人物，再点一次取消；初筛的「交谈」可在「关系」表里改成实际关系。'
      });
      // 一对人物之间的关系：行→列、列→行 分开收集，展示时合并去重。
      const between = (a, b) => {
        const fwd = [];
        const bwd = [];
        for (const r of rels) {
          const from = norm(r.from);
          const to = norm(r.to);
          const role = norm(r.role);
          if (!role) continue;
          if (from === a && to === b) { if (!fwd.includes(role)) fwd.push(role); }
          else if (from === b && to === a) { if (!bwd.includes(role)) bwd.push(role); }
        }
        const merged = fwd.concat(bwd.filter((x) => !fwd.includes(x)));
        return { fwd, bwd, merged };
      };
      // 先把所有交叉格算好，高亮同一种关系词时不用反复重算。
      const cells = keptPeople.map((p) => keptPeople.map((q) => {
        if (p === q) return null;
        const pair = between(p.name, q.name);
        if (!pair.merged.length) return null;
        const term = pairTermOf(pair.merged);
        return { pair, term, level: intimacyLevelOf(term, pair.merged) };
      }));
      let focus = this.state.matrixFocus && this.state.matrixFocus.term ? this.state.matrixFocus : null;
      const hitNames = new Set();
      let hitCount = 0;
      if (focus) {
        for (let i = 0; i < keptPeople.length; i++) {
          for (let j = 0; j < keptPeople.length; j++) {
            const c = cells[i][j];
            if (c && c.term === focus.term) {
              hitCount++;
              hitNames.add(norm(keptPeople[i].name));
              hitNames.add(norm(keptPeople[j].name));
            }
          }
        }
        if (!hitCount) { focus = null; this.state.matrixFocus = null; }
      }
      if (focus) {
        const bar = matrixHost.createEl('div', { cls: 'reader-xm-focusbar' });
        const ordered = names.filter((n) => hitNames.has(n));
        bar.createEl('span', {
          cls: 'reader-xm-focus-text',
          text: '已高亮「' + focus.term + '」：涉及 ' + ordered.length + ' 人（' + ordered.join('、') + '），共 ' + hitCount + ' 格；其余关系已变淡，再点高亮格或按右侧按钮取消。'
        });
        const clearBtn = bar.createEl('button', { cls: 'reader-xm-clear', text: '取消高亮' });
        clearBtn.addEventListener('click', () => { this.state.matrixFocus = null; renderMatrix(); });
      }
      const wrap = matrixHost.createEl('div', { cls: 'reader-xmatrix-wrap' });
      const mt = wrap.createEl('table', { cls: 'reader-xmatrix' + (focus ? ' has-focus' : '') });
      const mh = mt.createEl('thead').createEl('tr');
      mh.createEl('th', { cls: 'reader-xm-corner', text: '人物 ╲ 人物' });
      for (const q of keptPeople) {
        let hcls = 'reader-xm-col';
        if (focus && hitNames.has(norm(q.name))) hcls += ' xm-hit';
        if (focus && focus.col === norm(q.name)) hcls += ' xm-origin';
        const th = mh.createEl('th', { cls: hcls, text: q.name });
        th.title = q.name + (q.count != null ? '（出现 ' + q.count + ' 次）' : '');
      }
      const mb = mt.createEl('tbody');
      for (let i = 0; i < keptPeople.length; i++) {
        const p = keptPeople[i];
        const tr = mb.createEl('tr');
        let rcls = 'reader-xm-row';
        if (focus && hitNames.has(norm(p.name))) rcls += ' xm-hit';
        if (focus && focus.row === norm(p.name)) rcls += ' xm-origin';
        tr.createEl('th', { cls: rcls, text: p.name + (p.count != null ? '（' + p.count + '）' : '') });
        for (let j = 0; j < keptPeople.length; j++) {
          const q = keptPeople[j];
          if (q === p) {
            tr.createEl('td', { cls: 'reader-xm-self', text: '—' });
            continue;
          }
          const cell = cells[i][j];
          if (!cell) {
            tr.createEl('td', { cls: 'reader-xm-empty', text: '' });
            continue;
          }
          let ccls = 'reader-xm-cell lv' + cell.level;
          if (focus) ccls += cell.term === focus.term ? ' xm-focus' : ' xm-dim';
          const td = tr.createEl('td', { cls: ccls, text: cell.term });
          const parts = [];
          if (cell.pair.fwd.length) parts.push(p.name + ' → ' + q.name + '：' + cell.pair.fwd.join('、'));
          if (cell.pair.bwd.length) parts.push(q.name + ' → ' + p.name + '：' + cell.pair.bwd.join('、'));
          if (cell.term !== cell.pair.merged.join('、')) parts.push('合称：' + cell.term);
          parts.push('亲疏：' + INTIMACY_HINTS[cell.level]);
          parts.push('点击高亮所有「' + cell.term + '」格与涉及人物');
          td.title = parts.join('\n');
          td.addEventListener('click', () => {
            const cur = this.state.matrixFocus;
            if (cur && cur.term === cell.term) this.state.matrixFocus = null;
            else this.state.matrixFocus = { term: cell.term, row: norm(p.name), col: norm(q.name) };
            renderMatrix();
          });
        }
      }
      const legend = matrixHost.createEl('div', { cls: 'reader-xm-legend' });
      legend.createEl('span', { cls: 'reader-xm-legend-title', text: '亲疏色深：' });
      for (let lv = 5; lv >= 1; lv--) {
        const item = legend.createEl('span', { cls: 'reader-xm-legend-item' });
        item.createEl('i', { cls: 'reader-xm-swatch lv' + lv });
        item.createEl('span', { text: INTIMACY_HINTS[lv] });
      }
      const has = rels.length;
      matrixHost.createEl('p', {
        cls: 'reader-hint',
        text: '共 ' + has + ' 条启用关系，填在 ' + names.length + ' × ' + names.length + ' 的交叉表里；同一对人物的多条关系（如既是「夫妻」又「交谈」）会并在一格。点击格子可单独高亮一种关系，方便看「某人的儿子 / 女儿 / 父母」这类同一关系涉及哪些人。'
      });
    };
    // 「人物」选择键：整组勾选，不用来回点 30 行复选框。
    renderPeople = () => {
      peopleHost.empty();
      peopleHost.createEl('h3', { text: '人物（勾选保留，可直接改名）' });
      const selBar = peopleHost.createEl('div', { cls: 'ca-row reader-select-bar' });
      selBar.createEl('span', { cls: 'reader-select-label', text: '人物选择键' });
      const master = selBar.createEl('input', { type: 'checkbox', cls: 'reader-master-check' });
      master.title = '全选 / 全不选';
      syncMaster = () => {
        const list = this.state.people;
        master.checked = list.length > 0 && list.every((p) => p.keep);
        master.indeterminate = !master.checked && list.some((p) => p.keep);
        if (countHint) {
          countHint.textContent = `已选 ${keptNames().length} / ${list.length} 人（上限 ${READER_MAX_PEOPLE} 人）；取消勾选会同时停用相关关系`;
        }
      };
      master.addEventListener('change', () => {
        for (const p of this.state.people) p.keep = master.checked;
        syncRelations();
        redrawAll();
      });
      const selBtn = (label, title, fn) => {
        const b = selBar.createEl('button', { cls: 'ca-btn', text: label });
        b.title = title;
        b.addEventListener('click', () => { fn(); syncRelations(); redrawAll(); });
      };
      selBtn('全选', '勾选全部人物', () => { for (const p of this.state.people) p.keep = true; });
      selBtn('全不选', '取消全部勾选', () => { for (const p of this.state.people) p.keep = false; });
      selBtn('反选', '反转当前勾选', () => { for (const p of this.state.people) p.keep = !p.keep; });
      selBtn('只留高频前 10', '按出现次数保留前 10 人', () => {
        const top = this.state.people.slice()
          .sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0)).slice(0, 10);
        const set = new Set(top);
        for (const p of this.state.people) p.keep = set.has(p);
      });
      countHint = selBar.createEl('span', { cls: 'reader-select-hint' });
      syncMaster();

      const pt = peopleHost.createEl('table');
      const ph = pt.createEl('thead').createEl('tr');
      for (const h of ['序', '保留', '姓名', '身份', '职业', '出生年', '出现次数', '操作']) ph.createEl('th', { text: h });
      const pb = pt.createEl('tbody');
      this.state.people.forEach((p, i) => {
        const tr = pb.createEl('tr');
        tr.createEl('td', { text: String(i + 1), cls: 'reader-rank' });
        const cb = tr.createEl('td').createEl('input', { type: 'checkbox' });
        cb.checked = p.keep;
        cb.title = '勾选保留该人物';
        cb.addEventListener('change', () => {
          p.keep = cb.checked;
          syncRelations();
          redrawLinked();
        });
        const nameCell = tr.createEl('td');
        const inp = nameCell.createEl('input', { type: 'text', cls: 'reader-input' });
        inp.value = p.name;
        inp.addEventListener('input', () => {
          const old = p.name;
          const next = norm(inp.value);
          p.name = next;
          if (old !== next) {
            for (const r of this.state.rels) {
              if (r.from === old) r.from = next;
              if (r.to === old) r.to = next;
            }
            syncRelations();
            redrawLinked();
          }
        });
        const mkField = (key, placeholder, type) => {
          const cell = tr.createEl('td');
          const input = cell.createEl('input', { type: type || 'text', cls: 'reader-input reader-input-sm' });
          input.placeholder = placeholder;
          input.value = p[key] == null ? '' : String(p[key]);
          input.addEventListener('input', () => { p[key] = input.value.trim(); renderMatrix(); });
        };
        mkField('identity', '如 男主角');
        mkField('job', '如 医生');
        mkField('birth', '如 1980', 'number');
        tr.createEl('td', { text: String(p.count) });
        const del = tr.createEl('td').createEl('button', { cls: 'ca-btn', text: '删除' });
        del.addEventListener('click', () => {
          const old = p.name;
          this.state.people.splice(i, 1);
          this.state.rels = this.state.rels.filter((r) => r.from !== old && r.to !== old);
          syncRelations();
          redrawAll();
        });
      });
    };

    renderRels = () => {
      relsHost.empty();
      relsHost.createEl('h3', { text: '关系（勾选保留，可改称呼与两端人物）' });
      relsHost.createEl('p', {
        cls: 'reader-hint',
        text: '下拉只列已勾选的人物。取消勾选人物会停用相关关系，重新勾选会恢复；你手动取消过的关系不会被自动恢复。'
      });
      const rt = relsHost.createEl('table');
      const rh = rt.createEl('thead').createEl('tr');
      for (const h of ['保留', '从', '称呼', '到', '次数', '依据', '操作']) rh.createEl('th', { text: h });
      const rb = rt.createEl('tbody');
      const names = keptNames();
      this.state.rels.forEach((r, i) => {
        const tr = rb.createEl('tr');
        if (!r.keep) tr.addClass('reader-row-muted');
        const cb = tr.createEl('td').createEl('input', { type: 'checkbox' });
        cb.checked = r.keep;
        cb.addEventListener('change', () => {
          r.keep = cb.checked;
          r._autoOff = false;
          renderMatrix();
        });
        const mkSelect = (value, field) => {
          const cell = tr.createEl('td');
          const sel = cell.createEl('select');
          // 端点不在已勾选名单时保留原值，避免下拉默认选中第一个人而悄悄改掉关系。
          if (!names.includes(value)) {
            const opt = sel.createEl('option', { text: value + '（未勾选）' });
            opt.value = value;
            opt.selected = true;
          }
          for (const n of names) {
            const opt = sel.createEl('option', { text: n });
            opt.value = n;
            if (n === value) opt.selected = true;
          }
          sel.addEventListener('change', () => { r[field] = sel.value; renderMatrix(); });
          return sel;
        };
        mkSelect(r.from, 'from');
        const roleCell = tr.createEl('td');
        const roleInp = roleCell.createEl('input', { type: 'text', cls: 'reader-input' });
        roleInp.value = r.role;
        roleInp.addEventListener('input', () => { r.role = roleInp.value; renderMatrix(); });
        mkSelect(r.to, 'to');
        tr.createEl('td', { text: String(r.weight || 1) });
        tr.createEl('td', { text: r.evidence || '' });
        const del = tr.createEl('td').createEl('button', { cls: 'ca-btn', text: '删除' });
        del.addEventListener('click', () => {
          this.state.rels.splice(i, 1);
          redrawAll();
        });
      });
    };

    // 团组关系：可选区。默认关闭，读者点关系键才产生数据，不强制、不推断。
    renderGroups = () => {
      groupHost.empty();
      groupHost.createEl('h3', { text: '团组关系（可选）' });
      const bar = groupHost.createEl('div', { cls: 'ca-row reader-group-bar' });
      const tg = bar.createEl('input', { type: 'checkbox', cls: 'reader-master-check' });
      tg.checked = this.state.groupLinksOn;
      tg.title = '启用团组关系';
      tg.addEventListener('change', () => { this.state.groupLinksOn = tg.checked; renderGroups(); });
      bar.createEl('span', {
        cls: 'reader-select-hint',
        text: '启用后可用关系键标注团组之间关系；不启用则结果里完全不写团组。'
      });
      if (!this.state.groupLinksOn) return;

      groupHost.createEl('p', {
        cls: 'reader-hint',
        text: '先填两个团组名，再点关系键。成员可选，用顿号或逗号分隔人物名；成员 ≥2 才会写进笔记的 groups frontmatter。'
      });
      const form = groupHost.createEl('div', { cls: 'ca-row reader-group-form' });
      const mkInput = (placeholder) => {
        const i = form.createEl('input', { type: 'text', cls: 'reader-input' });
        i.placeholder = placeholder;
        return i;
      };
      const aInp = mkInput('团组 A 名称');
      const aMem = mkInput('A 的成员（可选）');
      const bInp = mkInput('团组 B 名称');
      const bMem = mkInput('B 的成员（可选）');
      const custom = mkInput('自定义关系词');
      const register = (name, members) => {
        const n = norm(name);
        if (!n) return;
        const list = members ? members.split(/[、,，\s]+/).map(norm).filter(Boolean) : [];
        const ex = this.state.groups.find((g) => g.name === n);
        if (ex) { if (list.length) ex.members = list; }
        else this.state.groups.push({ name: n, members: list });
      };
      const addLink = (role) => {
        const from = norm(aInp.value);
        const to = norm(bInp.value);
        const r = norm(role);
        if (!from || !to) { new obsidian.Notice('请先填团组 A 和团组 B 的名称'); return; }
        if (!r) { new obsidian.Notice('请先选一个关系词或填自定义词'); return; }
        if (from === to) { new obsidian.Notice('两个团组名不能相同'); return; }
        register(from, aMem.value);
        register(to, bMem.value);
        this.state.groupLinks.push({ from, role: r, to, keep: true });
        renderGroups();
      };
      for (const term of GROUP_LINK_TERMS) {
        const b = form.createEl('button', { cls: 'ca-btn', text: term });
        b.title = `添加「${term}」团组关系`;
        b.addEventListener('click', () => addLink(term));
      }
      const customBtn = form.createEl('button', { cls: 'ca-btn', text: '自定义添加' });
      customBtn.addEventListener('click', () => addLink(custom.value));

      if (!this.state.groupLinks.length) {
        groupHost.createEl('p', { cls: 'reader-hint', text: '尚未添加团组关系。' });
        return;
      }
      groupHost.createEl('h3', { text: '已添加的团组关系（勾选保留）' });
      const t = groupHost.createEl('table');
      const th = t.createEl('thead').createEl('tr');
      for (const h of ['保留', '从', '关系', '到', '操作']) th.createEl('th', { text: h });
      const tb = t.createEl('tbody');
      this.state.groupLinks.forEach((l, i) => {
        const tr = tb.createEl('tr');
        if (!l.keep) tr.addClass('reader-row-muted');
        const cb = tr.createEl('td').createEl('input', { type: 'checkbox' });
        cb.checked = l.keep;
        cb.addEventListener('change', () => { l.keep = cb.checked; renderGroups(); });
        tr.createEl('td', { text: l.from });
        const roleCell = tr.createEl('td');
        const ri = roleCell.createEl('input', { type: 'text', cls: 'reader-input' });
        ri.value = l.role;
        ri.addEventListener('change', () => { l.role = norm(ri.value) || l.role; });
        tr.createEl('td', { text: l.to });
        const del = tr.createEl('td').createEl('button', { cls: 'ca-btn', text: '删除' });
        del.addEventListener('click', () => { this.state.groupLinks.splice(i, 1); renderGroups(); });
      });
      groupHost.createEl('p', {
        cls: 'reader-hint',
        text: '团组关系写入结果笔记的 groups frontmatter，并在画布「团组关系」标注里列出；不参与人物反向推断。'
      });
    };

    redrawAll();

    el.createEl('h3', { text: '年龄与时间事件（仅提醒，不强制修改）' });
    el.createEl('p', {
      cls: 'reader-hint reader-reminder-note',
      text: '以下是从原文扫到的年龄 / 年份线索，仅供参考：不会写入人物笔记，不会改动关系图，也不需要你在这里处理。需要用到时请到作者工作台手动添加。'
    });
    if (!this.state.reminders.length) {
      el.createEl('p', { text: '未在文中发现明显的年龄或时间事件线索。' });
    } else {
      const table = el.createEl('table');
      const head = table.createEl('thead').createEl('tr');
      for (const h of ['类型', '提醒', '原文依据']) head.createEl('th', { text: h });
      const body = table.createEl('tbody');
      for (const rem of this.state.reminders) {
        const tr = body.createEl('tr');
        tr.createEl('td', { text: rem.type });
        tr.createEl('td', { text: rem.text });
        tr.createEl('td', { text: rem.evidence });
      }
    }
  }
}

class RelationSettingTab extends obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new obsidian.Setting(containerEl)
      .setName('快捷操作')
      .setDesc('不用记命令：这里直接打开功能页，或重新载入插件（改完文件后生效）。')
      .addButton((btn) => btn
        .setButtonText('启动')
        .setCta()
        .onClick(async () => {
          if (this.plugin.settings.role === '作者') await this.plugin.activateAuthorView();
          else await this.plugin.activateReaderView();
        }))
      .addButton((btn) => btn
        .setButtonText('重新载入')
        .onClick(() => {
          this.app.commands.executeCommandById('app:reload');
        }))
      .addButton((btn) => btn
        .setButtonText('选身份')
        .onClick(() => this.plugin.openRoleModal()));
    new obsidian.Setting(containerEl)
      .setName('当前身份')
      .setDesc('读者=拖入小说出关系图；作者=用按钮写人物设定。换身份也可在命令面板执行「重新选择读者/作者」。')
      .addDropdown((drop) => drop
        .addOption('', '未选择')
        .addOption('读者', '读者')
        .addOption('作者', '作者')
        .setValue(this.plugin.settings.role || '')
        .onChange(async (v) => { await this.plugin.setRole(v); }));
    new obsidian.Setting(containerEl)
      .setName('读者分析结果文件夹')
      .setDesc('读者拖入小说后，人物笔记与关系画布保存到这里，每本书一个子文件夹。')
      .addText((text) => text
        .setPlaceholder('人物关系助手/读者分析')
        .setValue(this.plugin.settings.readerFolder)
        .onChange(async (v) => { this.plugin.settings.readerFolder = safePath(v); await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('人物笔记文件夹')
      .setDesc('只扫描这个文件夹下的笔记。留空则扫描全库。')
      .addText((text) => text
        .setPlaceholder('小说人物关系示例')
        .setValue(this.plugin.settings.folder)
        .onChange(async (v) => { this.plugin.settings.folder = safePath(v); await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('画布输出路径')
      .setDesc('生成的关系画布保存在库中的路径，只能是 .canvas 文件。')
      .addText((text) => text
        .setPlaceholder('小说人物关系示例/人物关系.canvas')
        .setValue(this.plugin.settings.canvasPath)
        .onChange(async (v) => { this.plugin.settings.canvasPath = safePath(v); await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('解析正文列表')
      .setDesc('同时读取正文里的「- 称呼：[[人物]]」和「- 团组[类型]：...」写法。')
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.parseBody)
        .onChange(async (v) => { this.plugin.settings.parseBody = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('按关系着色')
      .setDesc('画布连线按关系类型使用不同颜色。')
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.colorByRole)
        .onChange(async (v) => { this.plugin.settings.colorByRole = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('画布显示团组')
      .setDesc('为团组生成带名称的框，把成员卡片圈在一起。')
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.showGroups)
        .onChange(async (v) => { this.plugin.settings.showGroups = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('画布画团组关系连线')
      .setDesc('在两个团组框之间画带称呼的连线，按态势分色：红=对立、橙=敌友交替、绿=友好协同、青=同列/姻亲/包含、紫=自定义。关闭后只保留「团组关系」文本标注。')
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.showGroupLinkEdges)
        .onChange(async (v) => { this.plugin.settings.showGroupLinkEdges = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('人物边按态势分色（可选）')
      .setDesc('开启后，写了 stance 的关系按态势分色（红=对立、橙=摇摆、绿=协作、青=谱系、紫=其他），与团组连线同一套；没写 stance 的仍按称呼着色。')
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.colorByStance)
        .onChange(async (v) => { this.plugin.settings.colorByStance = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('画布切片年份 / 章节（可选）')
      .setDesc('填年份（1998）或「第14回」，只画当时有效的关系，另存为「…-1998年.canvas」，不覆盖全量图。留 0 或空则不切片。有效期用关系上的 since / until 标注；没标的关系始终保留。')
      .addText((text) => text
        .setPlaceholder('0 或 1998 或 第14回')
        .setValue(String(this.plugin.settings.canvasSliceYear || ''))
        .onChange(async (v) => { this.plugin.settings.canvasSliceYear = v.trim(); await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('别称映射（可选）')
      .setDesc('读者初筛时把常用叫法并到主名，写 JSON 对象，如 {"贾宝玉": ["宝玉", "怡红公子"]}。只合并出场次数与归一名字，不改写原文，关系「依据」仍显示原句。别称同时参与「交谈」共现判断，主名在正文里很少出现也能连上。')
      .addTextArea((area) => {
        area.setPlaceholder('{"贾宝玉": ["宝玉", "怡红公子"]}');
        area.setValue(this.plugin.settings.aliasesJson || '');
        if (area.inputEl) area.inputEl.rows = 4;
        area.onChange(async (value) => {
          this.plugin.settings.aliasesJson = value;
          await this.plugin.saveSettings();
        });
      });
    new obsidian.Setting(containerEl)
      .setName('默认年龄算法')
      .setDesc('周岁 = 年份相减；虚岁 = 年份相减再加一。人物笔记里的 ageMode 优先。')
      .addDropdown((drop) => drop
        .addOption('周岁', '周岁')
        .addOption('虚岁', '虚岁')
        .setValue(this.plugin.settings.ageMode)
        .onChange(async (v) => { this.plugin.settings.ageMode = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('故事基准年')
      .setDesc('填一个年份，关系画布上的年龄按该年算；留 0 则按该人物最后一个事件的年份。')
      .addText((text) => text
        .setPlaceholder('0')
        .setValue(String(this.plugin.settings.storyYear || 0))
        .onChange(async (v) => { this.plugin.settings.storyYear = toYear(v) || 0; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('关系画布显示年龄')
      .setDesc('在人物卡片下方标注当前年龄。')
      .addToggle((toggle) => toggle
        .setValue(this.plugin.settings.showAgeOnCanvas)
        .onChange(async (v) => { this.plugin.settings.showAgeOnCanvas = v; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('时间轴画布路径')
      .setDesc('留空则保存为扫描文件夹下的「时间轴.canvas」。')
      .addText((text) => text
        .setPlaceholder('小说人物关系示例/时间轴.canvas')
        .setValue(this.plugin.settings.timelineCanvasPath)
        .onChange(async (v) => { this.plugin.settings.timelineCanvasPath = safePath(v); await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('交谈关系阈值')
      .setDesc('同一对人物至少共现几句才生成「交谈」关系。调成 1 会显示全部对白关系，但关系图会更密。')
      .addDropdown((drop) => drop
        .addOption('1', '1 句')
        .addOption('2', '2 句')
        .addOption('3', '3 句')
        .setValue(String(this.plugin.settings.talkMin || 2))
        .onChange(async (v) => { this.plugin.settings.talkMin = Number(v) || 2; await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('关系矩阵列顺序（可选）')
      .setDesc('导出矩阵时列的先后。用逗号分隔关系称呼，例如：父亲,母亲,妻子,丈夫,领导,下属,朋友。没列出的关系排在后面，按出现次数排序。')
      .addText((text) => text
        .setPlaceholder('父亲,母亲,妻子,领导,下属')
        .setValue(this.plugin.settings.matrixColumns || '')
        .onChange(async (v) => { this.plugin.settings.matrixColumns = v.trim(); await this.plugin.saveSettings(); }));
    new obsidian.Setting(containerEl)
      .setName('自定义关系词表（可选）')
      .setDesc('在内置词表基础上补充或覆盖，写 JSON 对象。三种写法都支持：{"师兄": ["师弟", "师妹"]}、{"甲方": "乙方"}、{"父亲": {"男": "儿子", "女": "女儿"}}；想指定连线颜色可写 {"甲方": {"reverse": "乙方", "color": "2"}}。留空则只用内置词表。')
      .addTextArea((area) => {
        area.setPlaceholder('{"师兄": ["师弟", "师妹"]}');
        area.setValue(this.plugin.settings.relationsJson || '');
        if (area.inputEl) area.inputEl.rows = 5;
        area.onChange((value) => {
          this.plugin.settings.relationsJson = value;
          if (this._lexTimer) clearTimeout(this._lexTimer);
          this._lexTimer = setTimeout(async () => {
            await this.plugin.saveSettings();
            const error = this.plugin.buildRelations();
            new obsidian.Notice(error ? error : `关系词表已更新：共 ${Object.keys(this.plugin.relations).length} 条`);
          }, 500);
        });
      });
  }
}

module.exports = RelationHelper;
