/* First-task welcome for financial workbooks. The existing Agent owns the session and composer. */
(function () {
  'use strict';

  function asset(name) {
    return '<img class="ag-finance-art ag-finance-art-' + name + '" src="assets/finance-sidebar/' + name +
      (name === 'mascot-gradient' ? '.png' : '.svg') + '" alt="" draggable="false">';
  }

  function artSlot(name, layers) {
    return '<span class="ag-finance-art-slot ag-finance-art-slot-' + name + '" aria-hidden="true">' +
      layers.map(asset).join('') + '</span>';
  }

  function mount(aside, tab) {
    if (!EtFinanceRibbon.isEligible(tab)) return;
    var headerIcons = {
      'new': ['new-chat-outline', 'new-chat-plus'],
      history: ['history-outline', 'history-hands'],
      more: ['more'],
      collapse: ['collapse']
    };
    Object.keys(headerIcons).forEach(function (name) {
      aside.querySelector('[data-act="' + name + '"]').insertAdjacentHTML('beforeend', artSlot(name, headerIcons[name]));
    });

    var row = aside.querySelector('.ag-input-row');
    var add = row.querySelector('[aria-label="添加附件"]');
    add.insertAdjacentHTML('beforeend', artSlot('add', ['add']));
    add.insertAdjacentHTML('afterend', '<button type="button" class="ag-icon-btn ag-finance-home-only ag-finance-privacy" ' +
      'aria-label="脱敏模式" aria-pressed="false" title="脱敏模式">' + artSlot('shield', ['shield-outline', 'shield-mark']) + '</button>');
    var privacy = row.querySelector('.ag-finance-privacy');
    function updatePrivacy() {
      privacy.setAttribute('aria-pressed', String(!!tab.doc.reconciliationPrivacyEnabled));
    }
    privacy.addEventListener('click', function () {
      tab.doc.reconciliationPrivacyEnabled = !tab.doc.reconciliationPrivacyEnabled;
      updatePrivacy();
    });
    updatePrivacy();

    row.insertAdjacentHTML('beforeend', '<button type="button" class="ag-finance-home-only ag-finance-voice" ' +
      'aria-label="语音输入（演示）" title="语音输入（演示）" disabled>' + artSlot('voice', ['voice']) + '</button>');
    aside.querySelector('.ag-input-card').insertAdjacentHTML('afterend',
      '<div class="ag-finance-home-only ag-finance-context">' +
        '<span>' + artSlot('device', ['device']) + '专家模式<span class="ag-finance-context-dot"></span>本地' +
          artSlot('chevron', ['device-detail']) + '</span>' +
        '<span class="ag-finance-project">' + artSlot('project', ['project']) + '选择项目（可选）' +
          artSlot('chevron', ['chevron']) + '</span>' +
      '</div>');
  }

  function render(welcome, tab) {
    var evolved = EtFinanceEvolution.isEnabled();
    welcome.classList.remove('is-expert-welcome', 'is-record-welcome', 'ag-work-home');
    welcome.classList.add('ag-finance-first');
    welcome.classList.toggle('ag-finance-evolution-home', evolved);
    var intro = evolved ? '<div class="ag-finance-workstation"></div>' :
      '<div class="ag-finance-intro"><div class="ag-finance-hero">' +
        artSlot('mascot', ['mascot-left', 'mascot-top', 'mascot-bottom', 'mascot-gradient', 'mascot-face', 'mascot-eyes']) +
        '<h3>灵感已就绪，想写点什么？</h3>' +
      '</div></div>';
    welcome.innerHTML = intro +
      '<section class="ag-finance-first-recommendations" aria-label="为你推荐">' +
        '<div class="ag-finance-recommendations-title">为你推荐</div>' +
        '<div class="ag-finance-recommendations-list"></div>' +
      '</section>';

    if (evolved) renderWorkstation(welcome.querySelector('.ag-finance-workstation'));
    var list = welcome.querySelector('.ag-finance-recommendations-list');
    EtFinanceRibbon.recommendations(tab).forEach(function (item) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'finance-recommendation ag-finance-recommendation';
      button.innerHTML = artSlot('sparkles', ['sparkles']);
      var label = document.createElement('span');
      label.textContent = item.sidebarText;
      button.appendChild(label);
      button.addEventListener('click', function () { Agent.fillEtSuggestion(tab.id, item.prompt); });
      list.appendChild(button);
    });
  }

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function subsection(root, title, sample) {
    var section = element('section', 'ag-finance-work-section');
    var header = element('div', 'ag-finance-work-heading');
    header.appendChild(element('h3', '', title));
    if (sample) header.appendChild(element('span', 'ag-finance-sample', '示例'));
    section.appendChild(header);
    root.appendChild(section);
    return section;
  }
  function renderWorkstation(root) {
    var overview = EtWorkHome.overview();
    var allSamples = !overview.metrics.length && !overview.active.length && !overview.schedules.length;
    var metrics = overview.metrics.length ? overview.metrics : [
      { label: '已对账往来方', value: '18 家' },
      { label: '待确认差异', value: '6 笔', tone: 'warning' },
      { label: '待核销预付款', value: '¥12.8 万' }
    ];
    var summary = element('section', 'ag-finance-summary');
    summary.setAttribute('aria-label', '历史任务指标');
    if (!overview.metrics.length && !allSamples) {
      summary.appendChild(element('span', 'ag-finance-sample', '示例'));
    }
    var grid = element('div', 'ag-finance-metric-grid');
    metrics.slice(0, 3).forEach(function (metric) {
      var card = element('div', 'ag-finance-metric');
      if (metric.tone === 'warning') card.classList.add('is-warning');
      card.appendChild(element('span', '', metric.label));
      card.appendChild(element('strong', '', String(metric.value) + (metric.unit || '')));
      grid.appendChild(card);
    });
    summary.appendChild(grid);
    root.appendChild(summary);
    var active = overview.active.length ? overview.active : [
      { title: '11 月月结', stage: '检查应计未入账', finished: 2, total: 4 },
      { title: '供应商预付款清理', stage: '匹配到货与退款记录', finished: 1, total: 3 }
    ];
    var taskSection = subsection(root, '正在推进', !overview.active.length && !allSamples);
    var taskList = element('div', 'ag-finance-work-list');
    taskSection.appendChild(taskList);
    active.slice(0, 3).forEach(function (task) {
      var card = element(task.resume ? 'button' : 'div', 'ag-finance-work-row ag-finance-active-task');
      if (task.resume) { card.type = 'button'; card.addEventListener('click', task.resume); }
      var copy = element('span', 'ag-finance-work-copy');
      copy.appendChild(element('strong', '', task.title));
      copy.appendChild(element('span', 'ag-finance-stage', task.stage));
      card.appendChild(copy);
      var track = element('span', 'ag-finance-progress-group');
      track.appendChild(element('span', '', task.finished + '/' + task.total + ' 阶段'));
      var progress = element('progress', 'ag-finance-work-progress');
      progress.max = task.total;
      progress.value = task.finished;
      progress.setAttribute('aria-label', task.title + '进度');
      track.appendChild(progress);
      card.appendChild(track);
      taskList.appendChild(card);
    });
    var schedules = overview.schedules.length ? overview.schedules : [
      { title: '往来对账', detail: '每月 5 日 · 下次 12 月 5 日', status: '上期已完成' },
      { title: '月末暂估入账', detail: '每月末 · 本期 11 月 30 日', status: '待执行' }
    ];
    var scheduleSection = subsection(root, '周期任务', !overview.schedules.length && !allSamples);
    var scheduleList = element('div', 'ag-finance-work-list');
    scheduleSection.appendChild(scheduleList);
    schedules.forEach(function (task) {
      var row = element('div', 'ag-finance-work-row ag-finance-schedule');
      var copy = element('span', 'ag-finance-work-copy');
      copy.appendChild(element('strong', '', task.title));
      copy.appendChild(element('span', 'ag-finance-stage', task.detail));
      row.appendChild(copy);
      var status = element('span', 'ag-finance-schedule-status', task.status);
      status.dataset.status = task.status;
      row.appendChild(status);
      scheduleList.appendChild(row);
    });
    if (allSamples) root.appendChild(element('span', 'ag-finance-sample ag-finance-sample-note', '示例数据'));
  }

  window.EtFinanceSidebar = { mount: mount, render: render };
})();
