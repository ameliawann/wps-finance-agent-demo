/* 文档级财税功能区：入口只对财务表格显示，首次点击后创建选项卡。 */
(function () {
  'use strict';
  var icons = window.FINANCE_RIBBON_ICONS;
  var groups = [
    { label: '数据导入', commands: [
      { label: '单据识别', icon: 'invoice_assist', action: 'recognize' },
      { label: '报表底稿', icon: 'import_data_24', action: 'template' }
    ] },
    { label: '数据清洗', commands: [
      { label: '费用归集', icon: 'classification_summary_24', action: 'categorize' },
      { label: '对账匹配', icon: 'doc_comparison_24', action: 'match' }
    ] },
    { label: '数据计算', commands: [
      { label: '账务核销', icon: 'financial_24', action: 'write-off' },
      { label: '专业计算器', icon: 'math_finance_function_24', action: 'calculator' }
    ], compactColumns: [
      [
        { label: '工资', icon: 'financial_24', action: 'payroll' },
        { label: '个税', icon: 'people_tax_24', action: 'income-tax' }
      ], [
        { label: '折旧', icon: 'sheet_24', action: 'depreciation' },
        { label: '摊销', icon: 'clock_24', action: 'amortization' }
      ]
    ] },
    { label: '数据分析', commands: [
      { label: '差异归因', icon: 'data_comparison_24', action: 'variance' },
      { label: '预测测算', icon: 'chart_trendline_24', action: 'forecast' }
    ] },
    { label: '数据呈现', commands: [
      { label: '凭证导出', icon: 'doc', action: 'export-voucher' },
      { label: '财务图表', icon: 'chart_column_24', action: 'chart' }
    ] },
    { label: '数据校验', commands: [
      { label: '异常核查', icon: 'error_checking_24', action: 'audit' },
      { label: '勾稽校验', icon: 'sheet_24', action: 'cross-check' }
    ] }
  ];
  var taskPrompts = {
    recognize: '请识别我提供的发票、回单或凭证，提取编号、日期、往来方和金额。先确认文件和所需字段，再生成可核对的明细表。',
    template: '请按我提供的参考表生成报表底稿。先确认样表和数据源，再匹配字段并复用样表的结构、公式和样式。',
    categorize: '请按摘要、会计科目和已有分类归集当前表格中的费用，汇总各类金额，并列出无法确定分类的记录。',
    match: '请匹配当前工作簿中相关工作表。先确认来源表、匹配键和金额容差，再列出匹配和未匹配的记录。',
    'write-off': '请匹配挂账与后续收付记录，先确认核销顺序和金额口径，再计算已核销金额与未核销余额，列出待复核记录。',
    calculator: '请帮我做一项财务测算。先确认要算的是工资、个税、折旧还是摊销，以及所用数据和计算规则，再给出计算过程与结果底稿。',
    payroll: '请用当前数据测算工资。先确认人员匹配字段、应发项目、扣减项目和计薪期间，再生成应发、扣减与实发明细。',
    'income-tax': '请测算工资薪金个税。先确认计税地区、所属期、累计收入及扣除口径，再列出逐人测算过程。',
    depreciation: '请计算固定资产折旧。先确认折旧方法、资产原值、启用日期、预计使用年限和残值，再生成本期折旧与累计折旧明细。',
    amortization: '请计算费用摊销。先确认待摊金额、起止期间和分摊规则，再生成各期摊销额及剩余余额。',
    variance: '请基于当前表格做差异归因。先确认对比口径，按业务维度拆解差额并标出主要贡献项及对应明细。',
    forecast: '请用当前表格的历史数据做预测测算。先确认指标、期间及业务假设，再列出预测结果和关键假设。',
    'export-voucher': '请将已确认的业务记录整理为可导出的凭证。先确认凭证模板、科目映射和导出格式，再检查借贷平衡。',
    dashboard: '请根据当前财务表格制作看板。先确认关键指标和统计口径，再展示趋势、构成和异常明细。',
    chart: '请根据当前财务表格制作图表。先确认数据范围和要表达的财务指标，再选择合适的图表并标注期间和单位。',
    audit: '请核查当前财务表中的重复、缺失和异常金额，列出依据及对应的工作表和行号。',
    'cross-check': '请校验当前工作簿的财务勾稽关系。核对明细与合计、期初与期末，以及跨表对应指标，列出不一致项和来源位置。'
  };
  function workbookContext(tab) {
    return [tab.name || ''].concat([tab.doc].concat(tab.doc.sheets || []).map(function (sheet) {
      var cells = sheet.cells || {};
      var headers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (column) {
        return cells[column + '1'];
      });
      return [sheet.name || ''].concat(headers).join(' ');
    })).join(' ');
  }
  function recommendations(tab) {
    var context = workbookContext(tab);
    if (EtFinanceEvolution.isEnabled()) return EtFinanceEvolution.recommendations(context);
    if (/渠道对账单/.test(context) && /网关对账单/.test(context)) return [
      { ribbonText: '要我匹配这两份账单吗？', sidebarText: '要我逐笔匹配渠道和网关账单吗？', prompt: '请逐笔匹配渠道和网关账单，先和我确认匹配字段，再列出配对明细和未匹配项。', task: 0 },
      { ribbonText: '我帮你找重复编号', sidebarText: '我可以找出重复对账编号，标出它们所在的行。', prompt: '请在渠道和网关账单中找出重复的 ReconciliationId，忽略大小写，并标明表名、行号和金额。' },
      { ribbonText: '想看看未匹配金额吗？', sidebarText: '要我按渠道和币种汇总未匹配金额吗？', prompt: '请根据现有匹配结果，按渠道和币种汇总未匹配金额。如果还没有匹配结果，先告诉我需要哪张结果表。' }
    ];
    if (/账单|对账|流水|ReconciliationId/i.test(context)) return [
      { ribbonText: '要我把账单和流水对上吗？', sidebarText: '要我把账单和流水逐笔对上，列出哪几笔没匹配吗？', prompt: '请确认账单和流水的匹配字段，然后逐笔配对并列出未匹配记录。' },
      { ribbonText: '我帮你查重复流水', sidebarText: '我可以查查有没有重复流水，顺手标出所在行。', prompt: '请按流水编号检查重复记录，列出所在行及金额。编号缺失的行单独标记。' },
      { ribbonText: '想先看未匹配金额吗？', sidebarText: '要我把已标为未匹配的账单金额加总吗？', prompt: '请根据表里现有的匹配状态，按币种汇总未匹配记录的金额。' }
    ];
    if (/预算|实际数|预测/.test(context)) return [
      { ribbonText: '要我算算预算差额吗？', sidebarText: '要我按部门算出实际支出和预算差了多少吗？', prompt: '请在同一期间和口径下，按部门计算实际支出与预算的差额。' },
      { ribbonText: '我帮你找到超支明细', sidebarText: '我可以把超预算项目对应的费用明细找出来。', prompt: '请定位已标为超预算的项目对应的费用明细，并标出原表行号。' },
      { ribbonText: '想估一下期末支出吗？', sidebarText: '要我用已发生的支出，帮你估一下期末支出吗？', prompt: '请根据已发生支出和剩余期间测算期末支出，并列出测算假设。' }
    ];
    if (/应收|应付|往来|账龄/.test(context)) return [
      { ribbonText: '要我核一下往来余额吗？', sidebarText: '要我把往来明细汇总一下，看看能不能和余额表对上吗？', prompt: '请按往来方汇总明细余额，与余额表核对，并列出对不上的项目。' },
      { ribbonText: '我帮你筛出逾期款', sidebarText: '我可以按到期日筛出逾期未结的款项。', prompt: '请确认账龄基准日后，按到期日筛出逾期未结款项，并列出未结金额和逾期天数。' },
      { ribbonText: '想看看挂账对应哪笔款吗？', sidebarText: '我可以帮你找到长期挂账对应的收付款记录。', prompt: '请为已认定的长期挂账记录查找对应的收付款凭据，并标出所在表和行号。' }
    ];
    if (/发票|凭证|单据/.test(context)) return [
      { ribbonText: '要我查查单据有无重复吗？', sidebarText: '要我按单据编号找出重复记录吗？', prompt: '请按单据编号查找重复记录，列出重复编号、表名和行号。' },
      { ribbonText: '我帮你核对单据合计', sidebarText: '我可以把单据明细加一遍，标出合计对不上的单据。', prompt: '请逐张核对单据明细金额之和与表内合计，标出不一致单据和差额。' },
      { ribbonText: '想定位异常金额吗？', sidebarText: '我可以找出已标记的异常金额对应哪张单据。', prompt: '请将已标记的异常金额追溯到对应的单据编号和原表行号。' }
    ];
    if (/费用|成本/.test(context)) return [
      { ribbonText: '要我按科目归集费用吗？', sidebarText: '要我按科目归集这张表里的费用，把无法归类的记录单列出来吗？', prompt: '请按现有科目规则归集费用，将无法确定科目的记录单独列出。' },
      { ribbonText: '我帮你筛出费用异常', sidebarText: '我可以帮你筛出金额异常的费用，标出原表位置。', prompt: '请先和我确认异常金额的判断标准，再筛出费用明细中符合条件的记录和行号。' },
      { ribbonText: '想知道哪类费用占比最高吗？', sidebarText: '要我算一下各类费用占比，看看哪一类占得最多吗？', prompt: '请按现有费用分类计算各类金额及占总费用的比例，并按占比降序排列。' }
    ];
    return [
      { ribbonText: '要我核对明细和合计吗？', sidebarText: '要我把明细加一遍，标出和合计对不上的地方吗？', prompt: '请核对当前表中明细之和与合计行，列出不一致位置和差额。' },
      { ribbonText: '我帮你查漏填项', sidebarText: '我可以查查哪些必填字段漏填了。', prompt: '请先和我确认必填字段，再列出缺失字段及对应行号。' },
      { ribbonText: '想把财务指标画成图吗？', sidebarText: '要我把你关注的财务指标画成一张图吗？', prompt: '请和我确认关注的财务指标与数据范围，再用一张图展示。' }
    ];
  }
  function syncSidebar(root, isOpen) {
    var prompts = root.querySelector('.rb-finance-prompts');
    if (!prompts) return;
    prompts.hidden = isOpen;
    var items = recommendations(root.__financeTab);
    prompts.querySelectorAll('[data-finance-prompt]').forEach(function (button, index) {
      button.querySelector('.rb-finance-bubble-label').textContent = items[index].ribbonText;
      button.title = items[index].sidebarText;
    });
  }
  var serial = 0;
  function svg(name) {
    var suffix = '-finance-' + (++serial);
    return icons[name].replace(/\bid="([^"]+)"/g, 'id="$1' + suffix + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + suffix + ')');
  }
  function avatar() {
    return '<span class="rb-finance-avatar" aria-hidden="true"><img src="assets/finance-ribbon/expert-avatar.png" alt="" draggable="false"></span>';
  }
  function dropdownArrow() {
    return '<span class="rb-icon rb-icon-12" aria-hidden="true">' + svg('arrow_down_s') + '</span>';
  }
  function expertButton() {
    var name = EtExperts.financeName;
    return '<button type="button" class="rb-large rb-finance-expert" data-open-finance-expert aria-label="打开' + name + '">' +
      avatar() + '<span class="rb-large-label">' + name + '</span></button>';
  }
  function workbenchButton(compact) {
    var icon = '<span class="rb-icon rb-icon-' + (compact ? '16' : '24') + '" aria-hidden="true">' + svg('financial_24') + '</span>';
    return '<button type="button" class="' + (compact ? 'rb-sr-light-btn' : 'rb-large') +
      '" data-open-finance-ribbon aria-label="打开财务工作台">' +
      (compact ? icon + '<span>财务工作台</span>' : '<span class="rb-large-icon">' + icon +
        '</span><span class="rb-large-label">财务工作台</span>') + '</button>';
  }
  function promptHTML(index) {
    return '<button type="button" class="finance-recommendation rb-finance-bubble" data-finance-prompt="' + index + '">' +
      '<img class="rb-finance-sparkle" src="assets/finance-sidebar/sparkles.svg" alt="" draggable="false">' +
      '<span class="rb-finance-bubble-label"></span></button>';
  }
  function commandHTML(command) {
    var attrs = command.skill ? ' data-et-skill-entry="' + command.skill + '"' : ' data-finance-action="' + command.action + '"';
    var caret = '';
    if (command.skill === 'mine') {
      attrs += ' aria-haspopup="menu" aria-expanded="false" aria-controls="et-skills-menu"';
      caret = dropdownArrow();
    }
    if (command.action === 'connect') {
      attrs += ' popovertarget="finance-connectors" aria-haspopup="menu"';
      caret = dropdownArrow();
    }
    return '<button type="button" class="rb-large' + (caret ? ' rb-large-menu' : '') + '" aria-label="' + command.label + '"' + attrs + '><span class="rb-large-icon"><span class="rb-icon rb-icon-24" aria-hidden="true">' + svg(command.icon) + '</span></span><span class="rb-large-label">' + command.label + caret + '</span></button>';
  }
  function compactCommandHTML(command) {
    var action = command.workflow ? 'data-finance-workflow="' + command.workflow : 'data-finance-action="' + command.action;
    return '<button type="button" class="rb-tool" aria-label="' + command.label + '" ' + action + '">' +
      '<span class="rb-icon rb-icon-16" aria-hidden="true">' + svg(command.icon) + '</span>' +
      '<span class="rb-tool-label">' + command.label + '</span></button>';
  }
  function compactColumnsHTML(compactColumns) {
    return compactColumns.map(function (column) {
      return '<div class="rb-stack">' + column.map(compactCommandHTML).join('') + '</div>';
    }).join('');
  }
  function groupHTML(label, commands, compactColumns = [], trailing = '') {
    return '<!-- [RibbonGroup: commands and caption] --><section class="rb-group rb-finance-commands" aria-label="' + label + '"><div class="rb-group-content">' + commands.map(commandHTML).join('') + compactColumnsHTML(compactColumns) + trailing + '</div><div class="rb-group-label">' + label + '</div></section>';
  }
  function pinnedHTML() {
    var pins = EtFinanceEvolution.pinnedWorkflows().map(function (task) {
      return { label: task.label, icon: 'sheet_24', workflow: task.id };
    });
    return compactColumnsHTML([pins.slice(0, 2), pins.slice(2)].filter(function (column) { return column.length; }));
  }
  function refreshPins(root) {
    var pinned = root.querySelector('[data-finance-pinned]');
    if (pinned) pinned.innerHTML = pinnedHTML();
  }
  function eligible(tab) {
    if (!tab || tab.type !== 'et' || !tab.doc) return false;
    if (window.EtPayroll && EtPayroll.isPayroll(tab)) return false;
    return /财务|财税|费用|成本|账|往来|应收|应付|收支|流水|回单|凭证|发票|预算|资金|科目|折旧|摊销|月结|预付款|暂估|税|ReconciliationId/i.test(workbookContext(tab));
  }
  function addTab(root) {
    var list = root.querySelector('[data-ribbon-tabs] .kd-tabs-nav-list');
    if (!list || list.querySelector('[data-tab-id="finance"]')) return;
    list.insertAdjacentHTML('beforeend', '<!-- [Tabs: small ribbon] --><div id="rb-finance-tab" class="kd-tabs-tab-bar" role="tab" data-tab-id="finance" aria-selected="false" tabindex="-1" aria-controls="rb-finance-pane"><div class="kd-tabs-tab-bar-btn"><span class="kd-tabs-tab-bar-label">财务</span></div><div class="kd-tabs-tab-bar-ink"></div></div>');
  }
  function open(root, tab, focus) {
    tab.doc.financeRibbonOpened = true;
    addTab(root);
    RibbonLadder.select(root, 'finance');
    syncSidebar(root, Agent.isOpen());
    if (focus) root.querySelector('[data-tab-id="finance"]').focus();
  }
  var connectors = ['ERP / 财务系统', '电子发票平台', '银行流水', '数据库'];
  function connectorMenuHTML() {
    return '<div class="kd-menu finance-connectors" id="finance-connectors" popover role="menu" aria-label="数据连接器">' +
      '<div class="finance-connector-heading" role="presentation">数据连接器 <small>演示</small></div>' +
      connectors.map(function (name, index) {
        return '<button type="button" class="kd-menu-item" role="menuitem" data-finance-connector="' + index + '">' + name + '</button>';
      }).join('') + '</div>';
  }
  function paneContent() {
    var evolved = EtFinanceEvolution.isEnabled();
    var reuse = [{ label: '录制技能', icon: 'record_macro_24', skill: 'record' }];
    if (evolved) reuse.push({ label: '创建工具', icon: 'financial_toolbox_24', action: 'create-tool' });
    reuse.push({ label: evolved ? '我的' : '我的技能', icon: 'puzzle_wrench_24', skill: 'mine' });
    var html = '<div class="rb-body" role="toolbar" aria-label="财务工作台功能区">' +
      groupHTML('流程复用', reuse, [], evolved ? '<div class="rb-finance-pinned" data-finance-pinned>' + pinnedHTML() + '</div>' : '');
    var identity = '<div class="rb-divider-v rb-finance-identity-divider" aria-hidden="true"></div>' +
      '<section class="rb-group rb-finance-identity" aria-label="推荐专家与快捷提问"><div class="rb-group-content">' +
      expertButton() + '<div class="rb-finance-prompts" role="group" aria-label="快捷提问" hidden>' +
      '<div class="rb-finance-prompt-row">' + promptHTML(0) + promptHTML(1) + '</div>' +
      '<div class="rb-finance-prompt-row">' + promptHTML(2) +
      '<div class="finance-recommendation rb-finance-voice-bubble"><button type="button" data-finance-chat>你来说，我来做</button><button type="button" class="rb-finance-mic" data-finance-voice aria-label="语音输入">' + svg('microphone') + '</button></div></div>' +
      '</div></div><div class="rb-group-label">推荐专家</div></section>';
    return html + groups.map(function (group) {
      var commands = group.commands;
      if (evolved && group.label === '数据导入') {
        commands = commands.concat({ label: '连接系统', icon: 'existing_connections_24', action: 'connect' });
      }
      if (evolved && group.label === '数据呈现') {
        commands = [commands[0], { label: '财务看板', icon: 'chart_column_24', action: 'dashboard' }];
      }
      return '<div class="rb-divider-v" aria-hidden="true"></div>' + groupHTML(group.label, commands, group.compactColumns);
    }).join('') + identity + '</div>' + (evolved ? connectorMenuHTML() : '');
  }
  function planNotesHTML() {
    var evolutionPoints = [
      ['完整任务承接', '组合 L2 专业能力，主动推荐 L3 业务任务，逐步接管用户完整工作流。'],
      ['个性化能力供给', '支持自定义工具创建及统一管理，支持常用任务和工具固定至 Ribbon。'],
      ['数据连接能力拓展', '引入业务系统连接器及专业数据源，扩大任务承接范围。'],
      ['业务成果应用化', '引入 AI 仪表盘，支持可交互、可持续更新的业务看板。'],
      ['持续业务协作', '建设 Agent 个人工作台，集中呈现业务指标、任务进展及周期任务执行情况。'],
      ['多场景入口拓展 <span class="finance-plan-preview-note">Demo 暂未体现</span>', '挖掘更多高价值业务场景及触达入口，提升有效使用渗透率。']
    ];
    return '<details class="finance-plan-notes"><summary>方案思路</summary>' +
      '<section class="finance-plan-panel" aria-labelledby="finance-plan-title">' +
      '<header class="finance-plan-header"><h2 id="finance-plan-title"></h2>' +
      '<button type="button" class="finance-plan-minimize" data-finance-plan-minimize aria-label="最小化方案思路" title="最小化"><span aria-hidden="true"></span></button></header>' +
      '<div class="finance-plan-body" tabindex="0" role="group" aria-label="方案核心思路">' +
      '<div class="finance-plan-copy" data-finance-plan="first">' +
      '<p>采用<strong>「个人能力沉淀 + 专业能力供给 + 专家任务推荐」</strong>的架构，专业工具提供确定性的能力查找路径，专家推荐缩短标准能力与实际业务场景之间的距离。</p>' +
      '<p>财务专家是同一个数字同事，Ribbon 和侧边栏是它在不同交互状态下的两种形态。</p>' +
      '<dl class="finance-plan-states">' +
      '<div><dt>收起态（Ribbon）</dt><dd>轻量化的专家形象，承担任务发现和快速发起。</dd></div>' +
      '<div><dt>展开态（侧边栏）</dt><dd>完整的个人业务工作台，承担业务关注、任务管理、周期协作和任务发起。</dd></div>' +
      '</dl><p>推荐气泡随专家在两种形态间流转，互斥展示，避免重复供给。</p></div>' +
      '<dl class="finance-plan-copy finance-plan-points" data-finance-plan="evolution" hidden>' +
      evolutionPoints.map(function (point) { return '<div><dt>' + point[0] + '</dt><dd>' + point[1] + '</dd></div>'; }).join('') +
      '</dl></div></section></details>';
  }
  function minimizePlan(notes) {
    notes.open = false;
    notes.querySelector('summary').focus();
  }
  function syncVersionControl(root) {
    var version = EtFinanceEvolution.version();
    var title = root.querySelector('#finance-plan-title');
    root.querySelectorAll('[data-finance-version]').forEach(function (button) {
      var active = button.dataset.financeVersion === version;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      if (active) title.textContent = button.textContent;
    });
    root.querySelectorAll('[data-finance-plan]').forEach(function (copy) {
      copy.hidden = copy.dataset.financePlan !== version;
    });
    root.querySelector('.finance-plan-body').scrollTop = 0;
  }
  window.EtFinanceRibbon = {
    isEligible: eligible,
    recommendations: recommendations,
    syncSidebar: syncSidebar,
    refreshPins: refreshPins,
    renderWpsAiEntry: function (group, tab) {
      if (!eligible(tab)) return false;
      group.setAttribute('aria-label', '推荐专家');
      group.querySelector('.rb-group-content').innerHTML = expertButton();
      group.querySelector('.rb-group-label').textContent = '推荐专家';
      return true;
    },
    init: function (root, tab) {
      root.__rbDoc = tab.doc;
      root.__financeTab = eligible(tab) ? tab : null;
      if (!root.__financeTab) {
        root.querySelector('.finance-version-tools')?.remove();
        return;
      }
      var paneList = root.querySelector('.rb-ribbon .kd-tabs-pane-list');
      if (!paneList || paneList.querySelector('[data-pane="finance"]')) return;
      var entry = '<section class="rb-group rb-finance-entry" aria-label="财务工作台入口"><div class="rb-group-content">' +
        workbenchButton(false) + '</div><div class="rb-group-label">财务工具</div></section>';
      root.querySelector('[data-pane="home"] .rb-body-double').insertAdjacentHTML('beforeend', '<div class="rb-divider-v" aria-hidden="true"></div>' + entry);
      root.querySelector('[data-pane="home"] .rb-sr-rail').insertAdjacentHTML('beforeend',
        '<div class="rb-sr-sep" aria-hidden="true"></div><div class="rb-sr-group" aria-label="财务工作台入口">' + workbenchButton(true) + '</div>');
      paneList.insertAdjacentHTML('beforeend',
        '<section id="rb-finance-pane" class="kd-tabs-pane rb-finance-pane" role="tabpanel" aria-labelledby="rb-finance-tab" data-pane="finance" hidden>' +
        paneContent() + '</section>');
      if (!root.querySelector('.finance-version-tools')) {
        root.insertAdjacentHTML('beforeend', '<div class="finance-version-tools">' +
          '<div class="finance-version-switch" role="group" aria-label="财务方案版本">' +
          '<span>财务方案</span><button type="button" data-finance-version="first">首个版本</button>' +
          '<button type="button" data-finance-version="evolution">演进版本</button></div>' + planNotesHTML() + '</div>');
      }
      syncVersionControl(root);
      syncSidebar(root, Agent.isOpen());
      if (tab.doc.financeRibbonOpened) addTab(root);
      if (tab.doc.financeRibbonActive) open(root, tab, false);
      if (root.__financeBound) return;
      root.__financeBound = true;
      root.addEventListener('click', function (event) {
        var current = root.__financeTab;
        if (!current) return;
        var collapsePlan = event.target.closest('[data-finance-plan-minimize]');
        if (collapsePlan) {
          minimizePlan(collapsePlan.closest('.finance-plan-notes'));
          return;
        }
        var versionButton = event.target.closest('[data-finance-version]');
        if (versionButton && EtFinanceEvolution.setVersion(versionButton.dataset.financeVersion)) {
          var pane = root.querySelector('[data-pane="finance"]');
          pane.innerHTML = paneContent();
          pane.scrollLeft = 0;
          syncVersionControl(root);
          syncSidebar(root, Agent.isOpen());
          Agent.refreshEtExpert(current.id);
          return;
        }
        if (event.target.closest('[data-open-finance-ribbon]')) { open(root, current, true); return; }
        var connector = event.target.closest('[data-finance-connector]');
        if (connector) {
          connector.closest('[popover]').hidePopover();
          Agent.openEtFinanceExpert(current.id, '请准备从「' + connectors[Number(connector.dataset.financeConnector)] +
            '」导入财务数据。先确认数据表、期间、需要的字段和更新频率。');
          return;
        }
        var entry = event.target.closest('[data-open-finance-expert], [data-finance-action], [data-finance-prompt], [data-finance-workflow], [data-finance-chat], [data-finance-voice]');
        if (!entry) return;
        if (entry.dataset.financeAction === 'connect') {
          var rect = entry.getBoundingClientRect();
          var menu = root.querySelector('#finance-connectors');
          menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 228)) + 'px';
          menu.style.top = (rect.bottom + 4) + 'px';
          return;
        }
        if (entry.dataset.financeAction === 'create-tool') {
          EtFinanceEvolution.openToolCreator(function () {
            root.querySelector('[data-pane="finance"] [data-et-skill-entry="mine"]')?.click();
          });
          return;
        }
        var workflow = EtFinanceEvolution.workflow(entry.dataset.financeWorkflow);
        var prompt = entry.hasAttribute('data-finance-prompt')
          ? recommendations(current)[Number(entry.dataset.financePrompt)].prompt
          : workflow?.prompt || taskPrompts[entry.dataset.financeAction];
        Agent.openEtFinanceExpert(current.id, prompt);
      });
      root.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          var notes = event.target.closest('.finance-plan-notes[open]');
          if (notes) {
            event.preventDefault();
            minimizePlan(notes);
            return;
          }
        }
        if (!root.__financeTab || !event.target.matches('[data-tab-id="finance"]')) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(root, root.__financeTab, false); }
      });
    }
  };
})();
