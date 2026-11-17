/* 文档级财税功能区：入口只对财务表格显示，首次点击后创建选项卡。 */
(function () {
  'use strict';
  var icons = window.FINANCE_RIBBON_ICONS;
  var iconNames = ['sheet_24', 'financial_toolbox_24', 'math_finance_function_24', 'people_tax_24', 'chart_column_24'];
  var serial = 0;
  function svg(name) {
    var suffix = '-finance-' + (++serial);
    return icons[name].replace(/\bid="([^"]+)"/g, 'id="$1' + suffix + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + suffix + ')');
  }
  function avatar() {
    return '<span class="rb-finance-avatar" aria-hidden="true"><img src="assets/finance-ribbon/expert-avatar.png" alt="" draggable="false"></span>';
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
      '<section class="rb-group" aria-label="财务功能"><div class="rb-group-content">';
    iconNames.forEach(function (name, index) {
      html += '<button type="button" class="rb-large" data-finance-function="' + (index + 1) + '" aria-label="功能' + (index + 1) + '"><span class="rb-large-icon"><span class="rb-icon rb-icon-24" aria-hidden="true">' + svg(name) + '</span></span><span class="rb-large-label">功能' + (index + 1) + '</span></button>';
    });
    return html + '</div><div class="rb-group-label" role="status" data-finance-status>财务功能</div></section></div><div id="rb-finance-profile" class="rb-finance-profile" role="dialog" aria-label="财税助手介绍" hidden>' + avatar() + '<div class="rb-finance-profile-title">财税助手</div><p>报表解读加口径核对加异动归因，把财务数据变成管理层看得懂的结论</p><button type="button" class="kd-button kd-button-primary kd-button-m" data-finance-chat>对话</button></div></section>';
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
        var feature = event.target.closest('[data-finance-function]');
        if (feature) {
          root.querySelector('[data-finance-status]').textContent = '功能' + feature.getAttribute('data-finance-function') + ' 敬请期待';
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
        if (event.key === 'Escape') {
          var profile = root.querySelector('#rb-finance-profile');
          var trigger = root.querySelector('[data-finance-profile]');
          if (profile && !profile.hidden) { profile.hidden = true; trigger.setAttribute('aria-expanded', 'false'); trigger.focus(); }
        }
        if (!root.__financeTab || !event.target.matches('[data-tab-id="finance"]')) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(root, root.__financeTab, false); }
      });
    }
  };
})();
