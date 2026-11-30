/* The preview version and personal tools are shared by financial workbooks. */
(function () {
  'use strict';

  var storageKey = 'wps-finance-demo.evolution';
  var stored = {};
  try { stored = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch (error) {}

  var workflows = [
    {
      id: 'close', label: '月结', source: /月结|关账|总账|月末/,
      ribbonText: '本月月结要我接手吗？',
      sidebarText: '本月月结要我接手吗？我会整理调整事项和月结检查清单。',
      scope: '结账期间、总账余额表和各科目明细',
      steps: ['核对期初期末与明细余额', '检查应计未入账和待核销项目', '汇总调整事项与结账清单'],
      result: '月结检查清单、调整建议和待复核明细'
    }, {
      id: 'reconcile', label: '往来对账', source: /往来|应收|应付|账单|对账|流水/i,
      ribbonText: '这期往来对账交给我？',
      sidebarText: '这期往来对账交给我？我会核对双方账目，整理差异和对账单。',
      scope: '对账期间、往来方及双方明细',
      steps: ['识别双方表头和匹配字段', '按确认的口径逐笔匹配并计算差额', '按往来方归集未达账项与待确认异常'],
      result: '对账底稿、差异清单和拟发送的对账单'
    }, {
      id: 'prepayment', label: '预付款清理', source: /预付|定金|挂账/,
      ribbonText: '有预付款要清理吗？',
      sidebarText: '有预付款要清理吗？我可以把未核销余额、挂账原因和处理建议一起列清。',
      scope: '预付款台账、合同订单、到货及退款记录和清理基准日',
      steps: ['匹配预付款与后续到货或退款记录', '逐笔计算待核销余额与账龄', '区分漏核销、未交货、待退款等原因'],
      result: '预付款清理底稿、异常原因和逐笔处理建议'
    }, {
      id: 'accrual', label: '暂估入账', source: /暂估|未开票|入库/,
      ribbonText: '本期暂估要我来做吗？',
      sidebarText: '本期暂估要我来做吗？我会核对已收货未开票项目，整理凭证草稿和冲回清单。',
      scope: '入账期间、收货或验收明细、发票和历史暂估记录',
      steps: ['核对已收货未开票的项目', '按确认的规则计算暂估金额并检查重复暂估', '整理本期暂估与后续冲回的底稿'],
      result: '暂估入账底稿、凭证草稿和待跟进的冲回清单'
    }
  ];
  workflows.forEach(function (task) {
    task.prompt = '请帮我完成' + task.label + '。先和我确认' + task.scope + '。确认后，先' +
      task.steps.join('，再') + '。最后给我' + task.result + '，注明数据来源和尚待确认的事项。等我确认成果后再写入表格。';
  });

  function workflow(id) {
    return workflows.find(function (task) { return task.id === id; });
  }
  var version = stored.version === 'evolution' ? 'evolution' : 'first';
  var pins = Array.isArray(stored.pins) ? new Set(stored.pins.filter(workflow)) : new Set();
  var tools = Array.isArray(stored.tools) ? stored.tools.filter(function (tool) {
    return tool && typeof tool.id === 'string' && typeof tool.name === 'string' && typeof tool.prompt === 'string';
  }) : [];

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ version, pins: Array.from(pins), tools })); } catch (error) {}
  }
  function setVersion(value) {
    if ((value !== 'first' && value !== 'evolution') || version === value) return false;
    version = value;
    save();
    return true;
  }
  function togglePin(id) {
    if (!workflow(id)) return false;
    if (pins.has(id)) pins.delete(id);
    else pins.add(id);
    save();
    return pins.has(id);
  }
  function recommendations(context) {
    return workflows.filter(function (task) { return task.source.test(context); }).concat(
      workflows.filter(function (task) { return !task.source.test(context); })
    );
  }
  function prepareWorkflow(text) {
    if (version !== 'evolution') return;
    var task = workflows.find(function (item) { return text.startsWith('请帮我完成' + item.label + '。'); });
    if (!task) return;
    return {
      taskTitle: task.label,
      discoveryPlan: true,
      workflowProposal: true,
      taskPlan: ['确认输入范围', '拟定处理步骤', '明确交付成果'],
      steps: [
        { type: 'understanding', taskStage: 0, content: '我会先确认' + task.scope + '。' },
        { type: 'thinking', taskStage: 1, keepVisible: true, content: task.steps.map(function (step, index) {
          return (index + 1) + '. ' + step;
        }).join('\n') },
        { type: 'done', taskStage: 2, content: '拟交付：' + task.result +
          '。请确认期间、要用的工作表和处理规则，我会根据确认后的范围继续。' }
      ]
    };
  }

  function openToolCreator(onSave) {
    if (document.querySelector('.finance-tool-dialog')) return;
    var dialog = document.createElement('dialog');
    dialog.className = 'finance-tool-dialog';
    dialog.setAttribute('aria-labelledby', 'finance-tool-title');
    dialog.innerHTML = '<form><h2 id="finance-tool-title">创建工具</h2>' +
      '<label>工具名称<input name="toolName" required maxlength="24" placeholder="例如：供应商余额核对" autofocus></label>' +
      '<label>处理指令<textarea name="instructions" required maxlength="600" rows="4" placeholder="填写每次使用这个工具时要执行的步骤"></textarea></label>' +
      '<div class="finance-tool-actions"><button type="button" class="kd-button kd-button-secondary kd-button-m" data-cancel>取消</button>' +
      '<button type="submit" class="kd-button kd-button-primary kd-button-m">保存到「我的」</button></div></form>';
    var form = dialog.querySelector('form');
    var name = form.elements.toolName;
    var instructions = form.elements.instructions;
    [name, instructions].forEach(function (input) {
      input.addEventListener('input', function () { input.setCustomValidity(''); });
    });
    var saved = false;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var label = name.value.trim();
      var prompt = instructions.value.trim();
      name.setCustomValidity(!label ? '请输入工具名称' :
        tools.some(function (tool) { return tool.name === label; }) ? '已有同名工具' : '');
      instructions.setCustomValidity(prompt ? '' : '请输入处理指令');
      if (!form.reportValidity()) return;
      tools.push({ id: 'tool-' + Date.now() + '-' + tools.length, name: label, prompt: prompt });
      save();
      saved = true;
      dialog.close();
    });
    dialog.querySelector('[data-cancel]').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('close', function () {
      dialog.remove();
      if (saved) onSave();
    });
    document.body.appendChild(dialog);
    dialog.showModal();
  }

  window.EtFinanceEvolution = {
    isEnabled: function () { return version === 'evolution'; },
    version: function () { return version; },
    setVersion: setVersion,
    workflow: workflow,
    workflows: function () { return workflows.slice(); },
    recommendations: recommendations,
    prepareWorkflow: prepareWorkflow,
    isPinned: function (id) { return pins.has(id); },
    pinnedWorkflows: function () { return Array.from(pins, workflow); },
    togglePin: togglePin,
    tools: function () { return tools.slice(); },
    openToolCreator: openToolCreator
  };
})();
