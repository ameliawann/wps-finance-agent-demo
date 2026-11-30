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

    row.insertAdjacentHTML('beforeend', '<span class="ag-finance-home-only ag-finance-model">Pro 模式' +
      artSlot('chevron', ['chevron']) + '</span><button type="button" class="ag-finance-home-only ag-finance-voice" ' +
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
    welcome.classList.remove('is-expert-welcome', 'is-record-welcome');
    welcome.classList.add('ag-finance-first');
    welcome.innerHTML =
      '<div class="ag-finance-intro"><div class="ag-finance-hero">' +
        artSlot('mascot', ['mascot-left', 'mascot-top', 'mascot-bottom', 'mascot-gradient', 'mascot-face', 'mascot-eyes']) +
        '<h3>灵感已就绪，想写点什么？</h3>' +
      '</div></div>' +
      '<section class="ag-finance-first-recommendations" aria-label="为你推荐">' +
        '<div class="ag-finance-recommendations-title">为你推荐</div>' +
        '<div class="ag-finance-recommendations-list"></div>' +
      '</section>';

    var list = welcome.querySelector('.ag-finance-recommendations-list');
    EtFinanceRibbon.recommendations(tab).forEach(function (item) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'finance-recommendation ag-finance-recommendation';
      button.innerHTML = artSlot('sparkles', ['sparkles']);
      var label = document.createElement('span');
      label.textContent = item.label;
      button.appendChild(label);
      button.addEventListener('click', function () { Agent.fillEtSuggestion(tab.id, item.prompt); });
      list.appendChild(button);
    });
  }

  window.EtFinanceSidebar = { mount: mount, render: render };
})();
