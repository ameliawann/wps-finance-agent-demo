/* 文档级财税功能区：入口只对财务表格显示，首次点击后创建选项卡。 */
(function () {
  'use strict';
  var icons = window.FINANCE_RIBBON_ICONS;
  var groups = [
    { label: '获取数据', commands: [
      { label: '导入数据', icon: 'import_data_24', menu: 'import', children: [
        { label: '导入发票', icon: 'invoice_assist', action: 'import-invoice' },
        { label: '导入凭证', icon: 'doc', action: 'import-voucher' }
      ] },
      { label: '连接数据', icon: 'existing_connections_24', menu: 'connect', children: [
        { label: '连接到文件', icon: 'folder', action: 'connect-file' },
        { label: '连接数据库', icon: 'database', action: 'connect-database' }
      ] }
    ] },
    { label: '核对检查', commands: [
      { label: '财务对账', icon: 'financial_24', action: 'reconcile' },
      { label: '三单匹配', icon: 'doc_comparison_24', action: 'three-way' },
      { label: '财务稽核', icon: 'error_checking_24', action: 'audit' }
    ] },
    { label: '整理分析', commands: [
      { label: '费用归类', icon: 'classification_summary_24', action: 'categorize' },
      { label: '账龄分析', icon: 'clock_24', action: 'aging' },
      { label: '差异分析', icon: 'data_comparison_24', action: 'variance' }
    ] },
    { label: '报表出具', commands: [
      { label: '报表编制', icon: 'sheet_24', action: 'report' },
      { label: '预算预测', icon: 'chart_trendline_24', action: 'forecast' }
    ] }
  ];
  var taskPrompts = {
    'import-invoice': '请帮我导入发票，提取发票号码、开票日期、购销方、金额和税额，整理成可核对的发票明细表。先让我选择发票文件并确认字段。',
    'import-voucher': '请帮我导入凭证，整理凭证日期、编号、摘要、会计科目和借贷金额。先让我选择凭证文件并确认字段映射。',
    'connect-file': '我想连接到一个文件，获取其中的数据。请先让我选择文件，并确认工作表、数据范围和更新方式。',
    'connect-database': '我想连接数据库获取财务数据。请先确认数据库类型、连接方式和需要读取的表，不要修改源数据。',
    'three-way': '请帮我进行三单匹配。先确认要核对的三类单据、共同字段和匹配规则，再列出匹配结果与待核实的差异。',
    'audit': '请检查当前财务表格的重复记录、缺失字段、金额异常与借贷平衡，逐项列出依据、来源位置和待复核问题。',
    'categorize': '请帮我对费用归类。先确认费用分类口径，再按摘要、科目和已有分类整理费用，将无法确定的记录列为待确认。',
    'aging': '请帮我做账龄分析。先确认分析基准日、到期日字段和账龄区间，再汇总应收或应付余额，并列出逾期明细。',
    'report': '请帮我编制财务报表。先确认报表类型、会计期间、来源数据和报表模板，核对口径后生成报表。',
    'forecast': '请基于现有财务数据做预算预测。先确认预测期间、指标与假设，区分历史实际、预算和预测，并列出主要假设。'
  };
  var serial = 0;
  function svg(name) {
    var suffix = '-finance-' + (++serial);
    return icons[name].replace(/\bid="([^"]+)"/g, 'id="$1' + suffix + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + suffix + ')');
  }
  function avatar() {
    return '<span class="rb-finance-avatar" aria-hidden="true"><img src="assets/finance-ribbon/expert-avatar.png" alt="" draggable="false"></span>';
  }
  function commandHTML(command) {
    var attrs = command.menu ? ' data-finance-menu="' + command.menu + '" aria-haspopup="menu" aria-expanded="false" aria-controls="rb-finance-menu-' + command.menu + '"' : ' data-finance-action="' + command.action + '"';
    if (command.skill) attrs = ' data-et-skill-entry="' + command.skill + '"' + (command.skill === 'mine' ? ' aria-haspopup="menu" aria-expanded="false" aria-controls="et-skills-menu"' : '');
    var caret = command.menu || command.skill === 'mine' ? '<span class="rb-icon rb-icon-12" aria-hidden="true">' + svg('arrow_down_s') + '</span>' : '';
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
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.style.top = Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - menu.offsetHeight - 8)) + 'px';
    if (keyboard) menu.querySelector('[role="menuitem"]').focus({ preventScroll: true });
  }
  function eligible(tab) {
    if (tab.type !== 'et' || !tab.doc) return false;
    if (window.EtPayroll && EtPayroll.isPayroll(tab)) return false;
    var name = [tab.name || ''].concat((tab.doc.sheets || []).map(function (s) { return s.name || ''; })).join(' ');
    return /财务|财税|费用|账|收支|流水|回单|凭证|发票|预算|资金|税/.test(name);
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
    if (focus) root.querySelector('[data-tab-id="finance"]').focus();
  }
  function paneHTML() {
    var html = '<!-- [Toolbar: WPS AI Ribbon] --><section id="rb-finance-pane" class="kd-tabs-pane rb-finance-pane" role="tabpanel" aria-label="财税助手" aria-labelledby="rb-finance-tab" data-pane="finance" hidden><div class="rb-body" role="toolbar" aria-label="财税助手功能区">' +
      '<section class="rb-group rb-finance-identity" aria-label="财税助手与快捷提问"><div class="rb-group-content"><button type="button" class="rb-finance-person" data-finance-profile aria-haspopup="dialog" aria-expanded="false" aria-controls="rb-finance-profile" aria-label="财税助手介绍">' + avatar() + '<span class="rb-finance-person-label">财税助手<span class="rb-finance-chevron" aria-hidden="true">' + svg('arrow_down_s') + '</span></span></button><div class="rb-finance-prompts" role="group" aria-label="财税助手快捷提问">' +
      '<div class="rb-finance-prompt-row"><button type="button" class="rb-finance-bubble" data-finance-prompt="report">帮我做份经营报表</button><button type="button" class="rb-finance-bubble" data-finance-prompt="cost">找出成本的异常</button></div>' +
      '<div class="rb-finance-prompt-row"><button type="button" class="rb-finance-bubble" data-finance-prompt="sales">让销售专家看看</button><div class="rb-finance-voice-bubble"><button type="button" data-finance-chat>你来说，我来做</button><button type="button" class="rb-finance-mic" data-finance-voice aria-label="语音输入">' + svg('microphone') + '</button></div></div>' +
      '</div></div><div class="rb-group-label">智能助理</div></section><div class="rb-divider-v" aria-hidden="true"></div>' +
      groupHTML('流程复用', [
        { label: '录制技能', icon: 'record_macro_24', skill: 'record' },
        { label: '我的技能', icon: 'puzzle_wrench_24', skill: 'mine' }
      ]);
    var menus = '';
    groups.forEach(function (group) {
      html += '<div class="rb-divider-v" aria-hidden="true"></div>' + groupHTML(group.label, group.commands);
      group.commands.forEach(function (command) {
        if (!command.children) return;
        menus += '<!-- [Menu: standard dropdown] --><ul id="rb-finance-menu-' + command.menu + '" class="kd-menu rb-finance-action-menu" role="menu" aria-label="' + command.label + '" hidden>' + command.children.map(function (child) {
          return '<li role="none"><button type="button" class="kd-menu-item" role="menuitem" tabindex="-1" data-finance-action="' + child.action + '"><span class="kd-menu-item-icon" aria-hidden="true">' + svg(child.icon) + '</span><span class="kd-menu-item-content">' + child.label + '</span></button></li>';
        }).join('') + '</ul>';
      });
    });
    return html + '</div>' + menus + '<div id="rb-finance-profile" class="rb-finance-profile" role="dialog" aria-label="财税助手介绍" hidden>' + avatar() + '<div class="rb-finance-profile-title">财税助手</div><p>报表解读加口径核对加异动归因，把财务数据变成管理层看得懂的结论</p><button type="button" class="kd-button kd-button-primary kd-button-m" data-finance-chat>对话</button></div></section>';
  }
  window.EtFinanceRibbon = {
    init: function (root, tab) {
      root.__rbDoc = tab.doc;
      root.__financeTab = eligible(tab) ? tab : null;
      if (!root.__financeTab) return;
      var paneList = root.querySelector('.rb-ribbon .kd-tabs-pane-list');
      if (!paneList || paneList.querySelector('[data-pane="finance"]')) return;
      var entry = '<section class="rb-group rb-finance-entry" aria-label="财税助手入口"><div class="rb-group-content"><button type="button" class="rb-large" data-open-finance-ribbon aria-label="打开财税助手选项卡">' + avatar() + '<span class="rb-large-label">财税助手</span></button></div><div class="rb-group-label">财税助手</div></section>';
      root.querySelector('[data-pane="home"] .rb-body-double').insertAdjacentHTML('beforeend', '<div class="rb-divider-v" aria-hidden="true"></div>' + entry);
      root.querySelector('[data-pane="home"] .rb-sr-rail').insertAdjacentHTML('beforeend', '<div class="rb-sr-sep" aria-hidden="true"></div><div class="rb-sr-group" aria-label="财税助手入口"><button type="button" class="rb-sr-light-btn" data-open-finance-ribbon aria-label="打开财税助手选项卡">' + avatar() + '<span>财税助手</span></button></div>');
      paneList.insertAdjacentHTML('beforeend', paneHTML());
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
        closeMenus(root, false);
        var profileTrigger = event.target.closest('[data-finance-profile]');
        var profile = root.querySelector('#rb-finance-profile');
        if (profileTrigger) {
          var expanded = profileTrigger.getAttribute('aria-expanded') !== 'true';
          profileTrigger.setAttribute('aria-expanded', String(expanded));
          profile.hidden = !expanded;
          var rect = profileTrigger.getBoundingClientRect();
          profile.style.left = Math.max(8, rect.left) + 'px';
          profile.style.top = (rect.bottom + 8) + 'px';
          return;
        }
        if (profile && !event.target.closest('.rb-finance-profile')) {
          profile.hidden = true;
          root.querySelector('[data-finance-profile]').setAttribute('aria-expanded', 'false');
        }
        var feature = event.target.closest('[data-finance-action]');
        if (feature) {
          if (!Agent.isOpen()) Agent.toggle();
          var action = feature.getAttribute('data-finance-action');
          if (action === 'reconcile' || action === 'variance') Agent.openEtTask(current.id, action === 'reconcile' ? 0 : 1);
          else Agent.fillEtSuggestion(current.id, taskPrompts[action]);
          return;
        }
        var prompt = event.target.closest('[data-finance-prompt]');
        if (event.target.closest('[data-finance-chat], [data-finance-voice]') || prompt) {
          if (!Agent.isOpen()) Agent.toggle();
          var copy = { report: '帮我做份经营报表', cost: '找出成本的异常', sales: '请从销售分析专家的角度，分析当前表格中的销售表现。' };
          if (prompt) Agent.fillEtSuggestion(current.id, copy[prompt.getAttribute('data-finance-prompt')]);
          else { var composer = root.querySelector('.agent-sidebar [contenteditable="true"]'); if (composer) composer.focus(); }
          if (profile) { profile.hidden = true; root.querySelector('[data-finance-profile]').setAttribute('aria-expanded', 'false'); }
        }
      });
      root.addEventListener('keydown', function (event) {
        var menuTrigger = event.target.closest('[data-finance-menu]');
        if (menuTrigger && event.key === 'ArrowDown') { event.preventDefault(); toggleMenu(root, menuTrigger, true); return; }
        var actionMenu = event.target.closest('.rb-finance-action-menu');
        if (actionMenu && /^(ArrowDown|ArrowUp|Home|End)$/.test(event.key)) {
          event.preventDefault();
          var items = Array.prototype.slice.call(actionMenu.querySelectorAll('[role="menuitem"]'));
          var index = items.indexOf(document.activeElement);
          index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items[index].focus({ preventScroll: true }); return;
        }
        if (actionMenu && event.key === 'Tab') closeMenus(root, false);
        if (event.key === 'Escape') {
          closeMenus(root, true);
          var profile = root.querySelector('#rb-finance-profile');
          var trigger = root.querySelector('[data-finance-profile]');
          if (profile && !profile.hidden) { profile.hidden = true; trigger.setAttribute('aria-expanded', 'false'); trigger.focus(); }
        }
        if (!root.__financeTab || !event.target.matches('[data-tab-id="finance"]')) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(root, root.__financeTab, false); }
      });
      document.addEventListener('click', function (event) { if (!root.contains(event.target)) closeMenus(root, false); });
      window.addEventListener('resize', function () { closeMenus(root, false); });
      root.addEventListener('wheel', function (event) { if (event.target.closest('.rb-finance-pane') && !event.target.closest('.rb-finance-action-menu')) closeMenus(root, false); }, { passive: true });
    }
  };
})();
