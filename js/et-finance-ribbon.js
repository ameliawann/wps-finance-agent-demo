/* 文档级财税功能区：入口只对财务表格显示，首次点击后创建选项卡。 */
(function () {
  'use strict';
  var icons = window.FINANCE_RIBBON_ICONS;
  var groups = [
    { label: '数据导入', commands: [
      { label: '单据识别', icon: 'invoice_assist', action: 'recognize' },
      { label: '做同款', icon: 'import_data_24', action: 'template' }
    ] },
    { label: '数据清洗', commands: [
      { label: '归集分类', icon: 'classification_summary_24', action: 'categorize' },
      { label: '跨表匹配', icon: 'doc_comparison_24', action: 'match' }
    ] },
    { label: '数据计算', commands: [
      { label: '账务核销', icon: 'financial_24', action: 'write-off' },
      { label: '专业计算器', icon: 'math_finance_function_24', menu: 'calculator', children: [
        { label: '工资', icon: 'financial_24', action: 'payroll' },
        { label: '个税', icon: 'people_tax_24', action: 'income-tax' },
        { label: '折旧', icon: 'sheet_24', action: 'depreciation' },
        { label: '摊销', icon: 'clock_24', action: 'amortization' }
      ] }
    ] },
    { label: '数据分析', commands: [
      { label: '差异归因', icon: 'data_comparison_24', action: 'variance' },
      { label: '异常溯源', icon: 'error_checking_24', action: 'trace' },
      { label: '预测测算', icon: 'chart_trendline_24', action: 'forecast' }
    ] },
    { label: '数据呈现', commands: [
      { label: '凭证导出', icon: 'doc', action: 'export-voucher' },
      { label: '财务看板', icon: 'chart_column_24', action: 'dashboard' }
    ] },
    { label: '数据校验', commands: [
      { label: '异常核查', icon: 'error_checking_24', action: 'audit' },
      { label: '勾稽校验', icon: 'sheet_24', action: 'cross-check' }
    ] }
  ];
  var taskPrompts = {
    recognize: '请识别我提供的发票、回单或凭证，提取编号、日期、往来方和金额。先确认文件和所需字段，再生成可核对的明细表。',
    template: '请按我提供的参考表做同款。先确认样表和数据源，再匹配字段并复用样表的结构、公式和样式。',
    categorize: '请按摘要、会计科目和已有分类归集当前表格中的费用，汇总各类金额，并列出无法确定分类的记录。',
    match: '请匹配当前工作簿中相关工作表。先确认来源表、匹配键和金额容差，再列出匹配和未匹配的记录。',
    'write-off': '请匹配挂账与后续收付记录，先确认核销顺序和金额口径，再计算已核销金额与未核销余额，列出待复核记录。',
    payroll: '请用当前数据测算工资。先确认人员匹配字段、应发项目、扣减项目和计薪期间，再生成应发、扣减与实发明细。',
    'income-tax': '请测算工资薪金个税。先确认计税地区、所属期、累计收入及扣除口径，再列出逐人测算过程。',
    depreciation: '请计算固定资产折旧。先确认折旧方法、资产原值、启用日期、预计使用年限和残值，再生成本期折旧与累计折旧明细。',
    amortization: '请计算费用摊销。先确认待摊金额、起止期间和分摊规则，再生成各期摊销额及剩余余额。',
    variance: '请基于当前表格做差异归因。先确认对比口径，按业务维度拆解差额并标出主要贡献项及对应明细。',
    trace: '请追溯当前表格中异常或未匹配记录的来源，定位到工作表和行号，并列出可能原因及待复核项。',
    forecast: '请用当前表格的历史数据做预测测算。先确认指标、期间及业务假设，再列出预测结果和关键假设。',
    'export-voucher': '请将已确认的业务记录整理为可导出的凭证。先确认凭证模板、科目映射和导出格式，再检查借贷平衡。',
    dashboard: '请根据当前财务表格制作看板。先确认关键指标和统计口径，再展示趋势、构成和异常明细。',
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
    if (/渠道对账单/.test(context) && /网关对账单/.test(context)) return [
      { label: '核对渠道与网关账单', prompt: '帮我核对渠道与网关账单，确认匹配规则并列出差异。', task: 0 },
      { label: '检查重复对账编号', prompt: '检查渠道与网关账单中重复的 ReconciliationId，列出工作表、行号和对应金额。' },
      { label: '汇总未匹配金额', prompt: '按渠道和币种汇总未匹配金额，并列出差异最大的记录。' }
    ];
    if (/账单|对账|流水|ReconciliationId/i.test(context)) return [
      { label: '核对账单与流水', prompt: '核对当前账单和对应流水，先确认匹配字段，再列出差异。' },
      { label: '检查重复记录', prompt: '检查当前账单或流水中的重复编号与金额，标明来源行。' },
      { label: '汇总未匹配金额', prompt: '汇总当前账单中的未匹配金额，并列出差异最大的记录。' }
    ];
    if (/预算|实际数|预测/.test(context)) return [
      { label: '检查预算执行差异', prompt: '按部门和费用类别对比预算与实际，列出偏差最大的项目。' },
      { label: '追溯超预算项目', prompt: '追溯超预算项目对应的费用明细，并标出来源行。' },
      { label: '测算期末预算执行', prompt: '基于已发生金额和剩余期间，测算期末预算执行情况。' }
    ];
    if (/应收|应付|往来|账龄/.test(context)) return [
      { label: '核对往来余额', prompt: '按往来方核对明细与汇总余额，并列出差异。' },
      { label: '查找逾期未结款', prompt: '依据账期和未结余额，列出逾期款项及账龄。' },
      { label: '追溯长期挂账', prompt: '列出长期挂账项目，追溯其对应收付款和未核销明细。' }
    ];
    if (/发票|凭证|单据/.test(context)) return [
      { label: '检查重复单据', prompt: '按单据编号检查重复记录，并列出对应行号。' },
      { label: '核对单据合计', prompt: '核对单据明细金额与合计，标出不一致项。' },
      { label: '追溯金额异常', prompt: '标出异常金额并追溯到对应的单据和记录。' }
    ];
    if (/费用|成本/.test(context)) return [
      { label: '按科目归集费用', prompt: '按科目和费用类别归集现有记录，汇总金额。' },
      { label: '找出费用异常', prompt: '找出金额异常的费用明细并标注来源。' },
      { label: '汇总各类费用占比', prompt: '按费用类别汇总金额和占比，标出金额最高的类别。' }
    ];
    return [
      { label: '核对明细与合计', prompt: taskPrompts['cross-check'] },
      { label: '检查缺失与重复', prompt: taskPrompts.audit },
      { label: '汇总关键财务指标', prompt: taskPrompts.dashboard }
    ];
  }
  function syncSidebar(root, isOpen) {
    var prompts = root.querySelector('.rb-finance-prompts');
    if (!prompts) return;
    prompts.hidden = isOpen;
    if (isOpen) closeMenus(root, false);
    var items = recommendations(root.__financeTab);
    prompts.querySelectorAll('[data-finance-prompt]').forEach(function (button, index) {
      button.querySelector('.rb-finance-bubble-label').textContent = items[index].label;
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
  var financeAssistant = { id: 'finance', name: '财税助手' };

  function assistantOptions() {
    return [financeAssistant].concat(EtExperts.getAssistantOptions().filter(function (option) {
      return option.id !== financeAssistant.id;
    }));
  }
  function selectedAssistant(tab) {
    return assistantOptions().find(function (option) {
      return option.id === tab.doc.financeRibbonAssistantId;
    }) || financeAssistant;
  }
  function dropdownArrow() {
    return '<span class="rb-icon rb-icon-12" aria-hidden="true">' + svg('arrow_down_s') + '</span>';
  }
  function assistantButton(tab, switches) {
    var label = switches ? selectedAssistant(tab).name : financeAssistant.name;
    var attrs = switches
      ? ' data-finance-menu="assistants" aria-haspopup="menu" aria-expanded="false" aria-controls="rb-finance-menu-assistants" aria-label="切换助手：' + label + '"'
      : ' data-open-finance-ribbon aria-label="打开财税助手选项卡"';
    return '<button type="button" class="rb-large rb-finance-assistant' + (switches ? ' rb-large-menu' : '') + '"' + attrs + '>' + avatar() +
      '<span class="rb-large-label"><span data-finance-assistant-name>' + label + '</span>' +
      (switches ? dropdownArrow() : '') +
      '</span></button>';
  }
  function assistantMenuHTML(tab) {
    var current = selectedAssistant(tab);
    return '<ul id="rb-finance-menu-assistants" class="kd-menu rb-finance-action-menu rb-finance-assistant-menu" role="menu" aria-label="切换助手" hidden>' +
      assistantOptions().map(function (option) {
        return '<li role="none"><button type="button" class="kd-menu-item" role="menuitemradio" tabindex="-1" aria-checked="' +
          (option.id === current.id) + '" data-finance-assistant-option="' + option.id + '">' +
          '<span class="kd-menu-item-content">' + option.name + '</span><span class="rb-finance-menu-check" aria-hidden="true">✓</span></button></li>';
      }).join('') + '</ul>';
  }
  function selectAssistant(root, tab, id) {
    tab.doc.financeRibbonAssistantId = id;
    var selected = selectedAssistant(tab);
    root.querySelectorAll('[data-finance-menu="assistants"]').forEach(function (button) {
      button.querySelector('[data-finance-assistant-name]').textContent = selected.name;
      button.setAttribute('aria-label', '切换助手：' + selected.name);
    });
    root.querySelectorAll('[data-finance-assistant-option]').forEach(function (option) {
      option.setAttribute('aria-checked', String(option.dataset.financeAssistantOption === selected.id));
    });
  }
  function promptHTML(index) {
    return '<button type="button" class="finance-recommendation rb-finance-bubble" data-finance-prompt="' + index + '">' +
      '<img class="rb-finance-sparkle" src="assets/finance-sidebar/sparkles.svg" alt="" draggable="false">' +
      '<span class="rb-finance-bubble-label"></span></button>';
  }
  function commandHTML(command) {
    var attrs = command.menu ? ' data-finance-menu="' + command.menu + '" aria-haspopup="menu" aria-expanded="false" aria-controls="rb-finance-menu-' + command.menu + '"' : ' data-finance-action="' + command.action + '"';
    if (command.skill) attrs = ' data-et-skill-entry="' + command.skill + '"' + (command.skill === 'mine' ? ' aria-haspopup="menu" aria-expanded="false" aria-controls="et-skills-menu"' : '');
    var caret = command.menu || command.skill === 'mine' ? dropdownArrow() : '';
    return '<button type="button" class="rb-large' + (caret ? ' rb-large-menu' : '') + '" aria-label="' + command.label + '"' + attrs + '><span class="rb-large-icon"><span class="rb-icon rb-icon-24" aria-hidden="true">' + svg(command.icon) + '</span></span><span class="rb-large-label">' + command.label + caret + '</span></button>';
  }
  function groupHTML(label, commands) {
    return '<!-- [RibbonGroup: commands and caption] --><section class="rb-group rb-finance-commands" aria-label="' + label + '"><div class="rb-group-content">' + commands.map(commandHTML).join('') + '</div><div class="rb-group-label">' + label + '</div></section>';
  }
  function closeMenus(root, returnFocus) {
    root.querySelectorAll('[data-finance-menu][aria-expanded="true"]').forEach(function (button) {
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) button.focus();
    });
    root.querySelectorAll('.rb-finance-action-menu').forEach(function (menu) { menu.hidden = true; });
  }
  function toggleMenu(root, button, keyboard) {
    var wasOpen = button.getAttribute('aria-expanded') === 'true';
    closeMenus(root, false);
    if (wasOpen && !keyboard) return;
    var menu = root.querySelector('#' + button.getAttribute('aria-controls'));
    var rect = button.getBoundingClientRect();
    var viewportMargin = 8;
    var gap = 4;
    var roomBelow = Math.max(0, window.innerHeight - rect.bottom - gap - viewportMargin);
    var roomAbove = Math.max(0, rect.top - gap - viewportMargin);

    menu.style.maxHeight = '';
    menu.hidden = false;
    var opensAbove = menu.offsetHeight > roomBelow && roomAbove > roomBelow;
    menu.style.maxHeight = (opensAbove ? roomAbove : roomBelow) + 'px';
    menu.style.left = Math.max(viewportMargin, Math.min(rect.left, window.innerWidth - menu.offsetWidth - viewportMargin)) + 'px';
    menu.style.top = (opensAbove ? rect.top - gap - menu.offsetHeight : rect.bottom + gap) + 'px';
    button.setAttribute('aria-expanded', 'true');
    if (keyboard) menu.querySelector('[aria-checked="true"], [role="menuitem"]').focus({ preventScroll: true });
  }
  function eligible(tab) {
    if (!tab || tab.type !== 'et' || !tab.doc) return false;
    if (window.EtPayroll && EtPayroll.isPayroll(tab)) return false;
    return /财务|财税|费用|成本|账|往来|应收|应付|收支|流水|回单|凭证|发票|预算|资金|科目|折旧|摊销|税|ReconciliationId/i.test(workbookContext(tab));
  }
  function addTab(root) {
    var list = root.querySelector('[data-ribbon-tabs] .kd-tabs-nav-list');
    if (!list || list.querySelector('[data-tab-id="finance"]')) return;
    list.insertAdjacentHTML('beforeend', '<!-- [Tabs: small ribbon] --><div id="rb-finance-tab" class="kd-tabs-tab-bar" role="tab" data-tab-id="finance" aria-selected="false" tabindex="-1" aria-controls="rb-finance-pane"><div class="kd-tabs-tab-bar-btn"><span class="kd-tabs-tab-bar-label">财税助手</span></div><div class="kd-tabs-tab-bar-ink"></div></div>');
  }
  function open(root, tab, focus) {
    tab.doc.financeRibbonOpened = true;
    addTab(root);
    RibbonLadder.select(root, 'finance');
    syncSidebar(root, Agent.isOpen());
    if (focus) root.querySelector('[data-tab-id="finance"]').focus();
  }
  function paneHTML(tab) {
    var html = '<!-- [Toolbar: WPS AI Ribbon] --><section id="rb-finance-pane" class="kd-tabs-pane rb-finance-pane" role="tabpanel" aria-label="财税助手" aria-labelledby="rb-finance-tab" data-pane="finance" hidden><div class="rb-body" role="toolbar" aria-label="财税助手功能区">' +
      groupHTML('流程复用', [
        { label: '录制技能', icon: 'record_macro_24', skill: 'record' },
        { label: '我的技能', icon: 'puzzle_wrench_24', skill: 'mine' }
      ]);
    var identity = '<div class="rb-divider-v rb-finance-identity-divider" aria-hidden="true"></div>' +
      '<section class="rb-group rb-finance-identity" aria-label="助手与快捷提问"><div class="rb-group-content">' +
      assistantButton(tab, true) + '<div class="rb-finance-prompts" role="group" aria-label="快捷提问" hidden>' +
      '<div class="rb-finance-prompt-row">' + promptHTML(0) + promptHTML(1) + '</div>' +
      '<div class="rb-finance-prompt-row">' + promptHTML(2) +
      '<div class="finance-recommendation rb-finance-voice-bubble"><button type="button" data-finance-chat>你来说，我来做</button><button type="button" class="rb-finance-mic" data-finance-voice aria-label="语音输入">' + svg('microphone') + '</button></div></div>' +
      '</div></div><div class="rb-group-label">智能助理</div></section>';
    return html + groups.map(function (group) {
      return '<div class="rb-divider-v" aria-hidden="true"></div>' + groupHTML(group.label, group.commands);
    }).join('') + identity + '</div></section>';
  }
  function commandMenusHTML() {
    return groups.flatMap(function (group) { return group.commands; }).filter(function (command) {
      return command.children;
    }).map(function (command) {
      var items = command.children.map(function (child) {
        return '<li role="none"><button type="button" class="kd-menu-item" role="menuitem" tabindex="-1" data-finance-action="' + child.action + '"><span class="kd-menu-item-icon" aria-hidden="true">' + svg(child.icon) + '</span><span class="kd-menu-item-content">' + child.label + '</span></button></li>';
      }).join('');
      return '<ul id="rb-finance-menu-' + command.menu + '" class="kd-menu rb-finance-action-menu" role="menu" aria-label="' + command.label + '" hidden>' + items + '</ul>';
    }).join('');
  }
  window.EtFinanceRibbon = {
    isEligible: eligible,
    recommendations: recommendations,
    syncSidebar: syncSidebar,
    renderWpsAiEntry: function (group, tab) {
      if (!eligible(tab)) return false;
      group.setAttribute('aria-label', '智能助手');
      group.querySelector('.rb-group-content').innerHTML = assistantButton(tab, true);
      group.querySelector('.rb-group-label').textContent = '智能助手';
      return true;
    },
    init: function (root, tab) {
      root.__rbDoc = tab.doc;
      root.__financeTab = eligible(tab) ? tab : null;
      if (!root.__financeTab) return;
      var paneList = root.querySelector('.rb-ribbon .kd-tabs-pane-list');
      if (!paneList || paneList.querySelector('[data-pane="finance"]')) return;
      var entry = '<section class="rb-group rb-finance-entry" aria-label="财税助手入口"><div class="rb-group-content">' +
        assistantButton(tab, false) + '</div><div class="rb-group-label">财税助手</div></section>';
      root.querySelector('[data-pane="home"] .rb-body-double').insertAdjacentHTML('beforeend', '<div class="rb-divider-v" aria-hidden="true"></div>' + entry);
      root.querySelector('[data-pane="home"] .rb-sr-rail').insertAdjacentHTML('beforeend', '<div class="rb-sr-sep" aria-hidden="true"></div><div class="rb-sr-group" aria-label="财税助手入口"><button type="button" class="rb-sr-light-btn" data-open-finance-ribbon aria-label="打开财税助手选项卡">' + avatar() + '<span>财税助手</span></button></div>');
      paneList.insertAdjacentHTML('beforeend', paneHTML(tab));
      var editorColumn = paneList.closest('.editor-col');
      editorColumn.insertAdjacentHTML('beforeend', assistantMenuHTML(tab) + commandMenusHTML());
      syncSidebar(root, Agent.isOpen());
      if (tab.doc.financeRibbonOpened) addTab(root);
      if (tab.doc.financeRibbonActive) open(root, tab, false);
      if (root.__financeBound) return;
      root.__financeBound = true;
      root.addEventListener('click', function (event) {
        var current = root.__financeTab;
        if (!current) return;
        if (event.target.closest('[data-open-finance-ribbon]')) { open(root, current, true); return; }
        var menuTrigger = event.target.closest('[data-finance-menu]');
        if (menuTrigger) { toggleMenu(root, menuTrigger, false); return; }
        var option = event.target.closest('[data-finance-assistant-option]');
        if (option) {
          selectAssistant(root, current, option.dataset.financeAssistantOption);
          closeMenus(root, true);
          return;
        }
        closeMenus(root, false);
        var feature = event.target.closest('[data-finance-action]');
        if (feature) {
          if (!Agent.isOpen()) Agent.toggle();
          var action = feature.getAttribute('data-finance-action');
          Agent.fillEtSuggestion(current.id, taskPrompts[action]);
          return;
        }
        var prompt = event.target.closest('[data-finance-prompt]');
        if (event.target.closest('[data-finance-chat], [data-finance-voice]') || prompt) {
          if (!Agent.isOpen()) Agent.toggle();
          if (prompt) Agent.fillEtSuggestion(current.id, recommendations(current)[Number(prompt.dataset.financePrompt)].prompt);
          else { var composer = root.querySelector('.agent-sidebar [contenteditable="true"]'); if (composer) composer.focus(); }
        }
      });
      root.addEventListener('keydown', function (event) {
        var menuTrigger = event.target.closest('[data-finance-menu]');
        if (menuTrigger && event.key === 'ArrowDown') { event.preventDefault(); toggleMenu(root, menuTrigger, true); return; }
        var actionMenu = event.target.closest('.rb-finance-action-menu');
        if (actionMenu && /^(ArrowDown|ArrowUp|Home|End)$/.test(event.key)) {
          event.preventDefault();
          var items = Array.prototype.slice.call(actionMenu.querySelectorAll('[role="menuitem"], [role="menuitemradio"]'));
          var index = items.indexOf(document.activeElement);
          index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items[index].focus({ preventScroll: true }); return;
        }
        if (actionMenu && event.key === 'Tab') closeMenus(root, false);
        if (event.key === 'Escape') {
          closeMenus(root, true);
        }
        if (!root.__financeTab || !event.target.matches('[data-tab-id="finance"]')) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(root, root.__financeTab, false); }
      });
      document.addEventListener('click', function (event) { if (!root.contains(event.target)) closeMenus(root, false); });
      window.addEventListener('resize', function () { closeMenus(root, false); });
      root.addEventListener('wheel', function (event) { if (event.target.closest('.rb-finance-pane, .rb-et-ai') && !event.target.closest('.rb-finance-action-menu')) closeMenus(root, false); }, { passive: true });
    }
  };
})();
