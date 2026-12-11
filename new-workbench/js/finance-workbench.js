(() => {
  "use strict";

  const icons = {
    home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
    apps: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    chart: '<rect x="3" y="12" width="4" height="8" rx="1"/><rect x="10" y="4" width="4" height="16" rx="1"/><rect x="17" y="8" width="4" height="12" rx="1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    message: '<path d="M4 4h16v13H9l-5 3zM8 8h8m-8 4h5"/>',
    sparkles: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z" fill="currentColor" stroke="none"/><path d="M4 2v5M2 4h5"/>',
    paperclip: '<path d="m8 13 7-7a3 3 0 1 1 4 4L9 20a5 5 0 0 1-7-7l9-9a2 2 0 1 1 3 3l-8 8a1 1 0 0 0 2 2l7-7"/>',
    send: '<path d="m3 10 18-7-6 18-4-8-8-3Zm8 3 10-10"/>',
    refresh: '<path d="M20 8a8 8 0 0 0-14-2L3 9m0-5v5h5m-4 7a8 8 0 0 0 14 2l3-3m0 5v-5h-5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
    match: '<path d="M4 7h16M8 3 4 7l4 4m12 6H4m12-4 4 4-4 4"/>',
    pie: '<path d="M11 3a9 9 0 1 0 10 10H11zM14 2v8h8a9 9 0 0 0-8-8Z"/>',
    book: '<path d="M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-2H3V4Zm18 0h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-2h6V4Z"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    trend: '<path d="M3 20h18M4 15l5-5 4 3 7-8m-5 0h5v5"/>'
  };

  const workbooks = [
    { name: "11月银行流水.xlsx", category: "bank" },
    { name: "12月费用明细.xlsx", category: "expense" },
    { name: "客户应收明细.xlsx", category: "receivable" }
  ];
  const recommendations = {
    bank: [
      ["整理银行流水", "清洗、分类、去重", "layers", "", "清理交易流水中的重复记录，按收支方向与用途分类，并输出整理后的流水明细。"],
      ["核对收支差异", "匹配流水与账目", "match", "blue", "按日期、金额与交易摘要核对流水和账目，列出未匹配记录和金额差异。"],
      ["生成收支报表", "按月统计收支及趋势", "chart", "orange", "按月汇总收入、支出和净流入，生成收支报表，并标出波动较大的月份。"],
      ["分析资金流向", "识别大额与异常交易", "pie", "purple", "按交易用途和对手方分析资金流向，列出大额交易和需要复核的异常记录。"],
      ["检查重复交易", "排查同日同额交易", "match", "blue", "按日期、金额和对手方识别疑似重复交易，并列出原始记录。"],
      ["汇总账户余额", "生成账户余额表", "db", "", "按账户汇总期初余额、收支变动和期末余额。"],
      ["登记现金流台账", "生成现金流分类台账", "book", "blue", "按现金流类别归集交易，生成可追溯的现金流台账。"],
      ["核查异常付款", "提取待复核支出", "trend", "purple", "检查高额付款与非工作时间交易，生成待复核清单。"]
    ],
    expense: [
      ["归集费用明细", "按科目统一归类", "layers", "", "按费用科目、部门和月份归集费用，并列出待确认的科目。"],
      ["分析费用构成", "查看费用占比及变化", "pie", "purple", "按部门与费用类型分析费用占比，并说明主要变化来源。"],
      ["核查重复报销", "定位疑似重复报销", "match", "blue", "按照报销人、日期、金额和单据编号筛查重复报销。"],
      ["生成费用台账", "汇总部门费用", "book", "orange", "生成包含部门、科目、报销金额和单据编号的费用台账。"],
      ["核对预算差异", "按部门找出超支项", "chart", "blue", "按科目与部门核对预算和实际费用，标记超支项。"],
      ["整理报销单据", "标记缺失字段", "calendar", "purple", "整理报销单据字段，并列出缺失编号或金额的记录。"],
      ["汇总月度费用", "输出月度费用表", "chart", "orange", "按月汇总各类费用并标记显著波动。"],
      ["找出异常开支", "提取大额及缺项", "trend", "", "排查大额、分类缺失和金额异常的开支。"]
    ],
    receivable: [
      ["分析应收账龄", "按逾期天数分组", "calendar", "purple", "按客户和逾期天数计算账龄，输出分档汇总及逾期明细。"],
      ["核对客户回款", "匹配应收与回款", "match", "blue", "按客户、合同与金额匹配应收和回款，列出待核销款项。"],
      ["生成催收清单", "按客户列出逾期款项", "book", "", "筛选逾期未结清款项，按到期日与金额输出催收清单。"],
      ["汇总坏账风险", "识别长期逾期款项", "chart", "orange", "按逾期账龄和客户集中度汇总风险敞口。"],
      ["汇总客户欠款", "输出客户余额表", "db", "blue", "按客户汇总未结清余额与最早逾期日。"],
      ["检查逾期异常", "核查日期和金额", "trend", "", "核查缺失到期日、负余额和异常逾期天数。"],
      ["对比应收变动", "查看期间增减", "chart", "orange", "对比本期与上期应收余额，拆分新增、回款和调整金额。"],
      ["整理回款计划", "按预计日期汇总", "calendar", "purple", "按客户和预计回款日期汇总未来回款计划。"]
    ]
  };
  const apps = [
    ["流水记账助手", "流水导入、分类记账、收支对账", "book", "blue", "bars"],
    ["多账套对账工具", "多账套数据导入、匹配、差异处理", "match", "blue", "table"],
    ["费用归集工具", "费用汇总归集、科目分类与汇总", "layers", "", "donut"],
    ["应收账龄分析", "账龄区间配置、逾期分析、明细导出", "calendar", "purple", "bars"],
    ["税务数据处理", "发票识别、税金归集、税负分析", "db", "blue", "bars"],
    ["预算执行跟踪", "预算编制、执行对比、偏差分析", "trend", "", "line"],
    ["成本利润分析", "产品 / 项目利润核算、结构分析", "pie", "purple", "bars"]
  ];
  const tasks = [
    ["整理上月银行流水", "流水登记", "12月3日", 0],
    ["生成月度费用台账", "费用归集工具", "12月5日", 2],
    ["完成渠道月度对账", "多账套对账", "12月10日", 1],
    ["核查应收账款账龄", "账龄分析", "12月15日", 3],
    ["生成月度经营分析报表", "经营分析", "12月20日", 6]
  ];
  const metrics = [
    ["本月收入", "601,060.16", "+12.5%"],
    ["本月支出", "505,197.12", "+8.1%"],
    ["本月净流入", "95,863.04", "+41.9%"],
    ["应收余额", "238,420.00", "+3.4%"],
    ["逾期应收金额", "42,680.00", "−2.1%"],
    ["本月费用率", "19.6%", "−0.8pp"]
  ];
  const initialHistory = ["11月银行流水分类整理", "渠道对账差异分析", "生成月度收支报表", "费用归集与科目分类", "应收账款账龄分析", "月度费用汇总", "客户回款核对"];
  const storageKey = "finance-workbench-demo-v1";
  const state = {
    history: initialHistory,
    done: [0, 1],
    selectedMetrics: [],
    favorites: [0, 2, 3],
    recent: [0, 1, 2],
    customApps: [],
    ...JSON.parse(localStorage.getItem(storageKey) || "{}")
  };

  const byId = id => document.getElementById(id);
  const icon = name => '<span data-icon="' + name + '"></span>';
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const persist = () => localStorage.setItem(storageKey, JSON.stringify(state));
  const dialog = byId("workbench-dialog");
  let activeFilter = "all";
  let batch = 0;
  let showAllHistory = false;
  const flows = window.createFinanceWorkbenchFlows({
    state, persist, byId, escape, icon, paintIcons, appAt,
    allApps: () => [...apps, ...state.customApps],
    currentWorkbook, recordApp, renderHistory
  });

  function paintIcons(scope = document) {
    scope.querySelectorAll("[data-icon]:empty").forEach(node => {
      const path = icons[node.dataset.icon];
      if (path) node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
    });
  }

  function currentWorkbook() {
    return workbooks[Number(byId("workbook").value)] || workbooks[0];
  }

  function route() {
    const hash = location.hash.slice(1);
    const screen = flows.route(hash);
    const page = ["apps", "dashboard"].includes(hash) ? hash : "home";
    byId("home-view").hidden = page !== "home";
    byId("apps-view").hidden = page === "dashboard";
    byId("dashboard-view").hidden = page !== "dashboard";
    document.querySelectorAll("[data-nav]").forEach(link => {
      if (!screen && link.dataset.nav === page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    byId("history-list").querySelectorAll("[data-history]").forEach(button => {
      button.setAttribute("aria-current", String(hash === "session/" + state.history[Number(button.dataset.history)]));
    });
    if (!screen && page !== "dashboard") renderApps();
    window.scrollTo(0, 0);
  }

  function startRecommendation([title, , , , text]) {
    flows.startTask("基于《" + currentWorkbook().name + "》，" + text, title);
  }

  function renderWorkbooks(selected = 0) {
    byId("workbook").innerHTML = workbooks.map((file, index) => '<option value="' + index + '">' + escape(file.name) + "</option>").join("");
    byId("workbook").value = selected;
    renderRecommendations();
  }

  function renderRecommendations() {
    const items = recommendations[currentWorkbook().category];
    const visible = items.slice(batch * 4, batch * 4 + 4);
    byId("recommendation-grid").innerHTML = visible.map(([title, description, symbol, tone], index) =>
      '<button type="button" class="recommendation-card" data-recommendation="' + index + '"><span class="tile-icon ' + tone + '">' + icon(symbol) + '</span><span class="chevron" aria-hidden="true">›</span><strong>' + title + '</strong><small>' + description + "</small></button>"
    ).join("");
    byId("quick-prompts").innerHTML = items.slice(0, 4).map(([title], index) => '<button type="button" data-quick="' + index + '">' + title + "</button>").join("");
    paintIcons(byId("recommendation-grid"));
  }

  function renderHistory() {
    const visible = showAllHistory ? state.history : state.history.slice(0, 5);
    byId("history-list").innerHTML = visible.map((value, index) =>
      '<button data-history="' + index + '" aria-current="' + (location.hash === "#session/" + value) + '">' + icon("message") + "<span>" + escape(flows.titleFor(value)) + "</span></button>"
    ).join("") + (state.history.length > 5 ? '<button class="history-toggle">' + (showAllHistory ? "收起历史" : "更多历史 …") + "</button>" : "");
    paintIcons(byId("history-list"));
  }

  function renderTasks() {
    byId("progress").value = state.done.length;
    byId("progress-label").textContent = state.done.length + " / " + tasks.length + " 已完成";
    byId("monthly-tasks").innerHTML = tasks.map(([name, tag, date], index) => {
      const done = state.done.includes(index);
      return '<div class="task-row"><button class="task-status' + (done ? ' done' : '') + '" data-task-status="' + index + '" aria-label="' + (done ? '标记为待处理' : '标记为已完成') + '：' + name + '" aria-pressed="' + done + '">' + (done ? "✓" : "") + '</button><div class="task-title" title="' + name + '">' + name + '<span class="task-tag">' + tag + '</span></div><span class="task-date">' + date + '</span>' + (done ? '<span class="done-label">已完成</span>' : '<button class="task-action" data-task="' + index + '">去处理</button>') + "</div>";
    }).join("");
  }

  function showDialog(title, body) {
    byId("dialog-title").textContent = title;
    byId("dialog-body").innerHTML = body;
    if (!dialog.open) dialog.showModal();
  }

  function renderMetrics() {
    const mini = '<svg viewBox="0 0 76 22" aria-hidden="true"><path d="M2 18 13 13 24 15 36 9 48 12 62 6 73 2m-6 0h6v6" fill="none" stroke="#20cb78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const metricCard = ([name, value, change]) => '<article class="metric"><div class="metric-label">' + name + '</div><div class="metric-value">' + value + '</div><div class="metric-change"><span>' + (change.startsWith("−") ? "▼ " : "▲ ") + change + "</span>" + mini + "</div></article>";
    byId("home-metrics").innerHTML = [0, 1, ...state.selectedMetrics].map(index => metricCard(metrics[index])).join("") + '<button class="metric-add" data-customize><span>＋</span><strong>自定义指标</strong><small>选择关注的核心数据</small></button>';
    byId("dashboard-metrics").innerHTML = metrics.map(metricCard).join("");
  }

  function customizeMetrics() {
    const options = metrics.slice(2).map(([name], index) => '<label><input type="checkbox" name="metric" value="' + (index + 2) + '"' + (state.selectedMetrics.includes(index + 2) ? " checked" : "") + '> ' + name + '</label>');
    showDialog("自定义首页指标", '<form id="metric-form"><div class="dialog-options">' + options.join("") + '</div><button class="primary-button" type="submit">保存</button></form>');
  }

  function appAt(index) {
    return [...apps, ...state.customApps][index];
  }

  function chartThumb(type) {
    if (type === "donut") return '<span class="mini-donut"></span>';
    if (type === "table") return '<span class="mini-table">' + "<i></i>".repeat(16) + "</span>";
    if (type === "line") return '<svg viewBox="0 0 180 45" aria-hidden="true"><path d="M2 36 30 32 53 24 80 32 111 19 143 23 178 10" fill="none" stroke="#a6ddd9" stroke-width="2"/><path d="M2 28 30 21 53 13 80 21 111 12 143 14 178 3" fill="none" stroke="#19c991" stroke-width="3"/></svg>';
    return [12, 19, 28, 22, 35, 41, 49].map(height => '<i style="height:' + height + 'px"></i>').join("");
  }

  function renderApps() {
    const filters = [
      ["all", "全部应用"],
      ["mine", "我创建的 " + (6 + state.customApps.length)],
      ["favorite", "我的收藏 " + state.favorites.length],
      ["recent", "最近使用"]
    ];
    byId("app-filters").innerHTML = filters.map(([key, title]) => '<button type="button" data-filter="' + key + '" aria-pressed="' + (activeFilter === key) + '">' + title + "</button>").join("");
    const all = [...apps, ...state.customApps].map((_, index) => index);
    const visible = { all, mine: all.slice(1), favorite: state.favorites, recent: state.recent }[activeFilter];
    const createCard = '<button class="app-card create-card" data-create><span class="plus">＋</span><strong>从空白开始创建</strong><small>自由描述需求，生成专属应用</small></button>';
    const cards = visible.map(index => {
      const [title, description, symbol, tone, chart] = appAt(index);
      return '<button class="app-card ' + tone + '" data-app="' + index + '"><div class="app-card-heading"><span class="tile-icon">' + icon(symbol) + '</span><div><h3>' + escape(title) + '</h3><small>' + escape(description) + '</small></div></div><div class="thumbnail" aria-hidden="true"><span class="mini-lines"></span><span class="mini-chart">' + chartThumb(chart) + "</span></div></button>";
    }).join("");
    byId("applications").innerHTML = (["all", "mine"].includes(activeFilter) ? createCard : "") + (cards || '<p class="empty">暂无应用</p>');
    paintIcons(byId("applications"));
  }

  function recordApp(index) {
    state.recent = [index, ...state.recent.filter(item => item !== index)];
    persist();
  }

  byId("workbook").addEventListener("change", () => {
    batch = 0;
    renderRecommendations();
  });
  byId("refresh").addEventListener("click", () => {
    batch = (batch + 1) % 2;
    renderRecommendations();
  });
  byId("attach").addEventListener("click", () => byId("file-input").click());
  byId("file-input").addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;
    const category = /应收|回款|欠款|账龄/.test(file.name) ? "receivable" : /费用|报销|预算/.test(file.name) ? "expense" : "bank";
    const existing = workbooks.findIndex(entry => entry.name === file.name);
    if (existing === -1) workbooks.push({ name: file.name, category });
    batch = 0;
    renderWorkbooks(existing === -1 ? workbooks.length - 1 : existing);
    event.target.value = "";
  });
  byId("composer").addEventListener("submit", event => {
    event.preventDefault();
    const prompt = byId("prompt").value.trim();
    if (!prompt) {
      byId("prompt").focus();
      return;
    }
    flows.startTask(prompt);
    byId("prompt").value = "";
  });
  byId("dialog-body").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.target);
    if (event.target.id === "metric-form") {
      state.selectedMetrics = data.getAll("metric").map(Number);
      renderMetrics();
    }
    persist();
    dialog.close();
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    const items = recommendations[currentWorkbook().category];
    if ("recommendation" in data) startRecommendation(items[batch * 4 + Number(data.recommendation)]);
    else if ("quick" in data) startRecommendation(items[Number(data.quick)]);
    else if ("history" in data) flows.openHistory(state.history[Number(data.history)]);
    else if (button.classList.contains("history-toggle")) {
      showAllHistory = !showAllHistory;
      renderHistory();
    } else if ("taskStatus" in data) {
      const index = Number(data.taskStatus);
      state.done = state.done.includes(index) ? state.done.filter(item => item !== index) : [...state.done, index];
      persist();
      renderTasks();
    } else if ("task" in data) {
      const [title, , , app] = tasks[Number(data.task)];
      recordApp(app);
      flows.startTask("基于《" + currentWorkbook().name + "》，" + title + "，并整理需要复核的明细。", title);
    } else if ("customize" in data || button.id === "dashboard-customize") customizeMetrics();
    else if ("filter" in data) {
      activeFilter = data.filter;
      renderApps();
    } else if ("app" in data) {
      if (dialog.open) dialog.close();
      flows.openApplication(Number(data.app));
    } else if ("template" in data) {
      dialog.close();
      flows.startCreate(Number(data.template));
    } else if ("create" in data) {
      flows.startCreate();
    } else if (button.id === "templates") {
      showDialog("模板中心", '<div class="dialog-options template-options">' + apps.map(([name, description], index) =>
        '<div class="template-option"><div><strong>' + escape(name) + '</strong><small>' + escape(description) +
        '</small></div><button type="button" data-app="' + index + '">打开</button><button type="button" data-template="' + index + '">用模板创建</button></div>'
      ).join("") + "</div>");
    }
  });

  byId("dashboard-chart").innerHTML = '<svg viewBox="0 0 720 250" role="img" aria-label="近六个月收支趋势示例"><g stroke="#e1ecef"><path d="M40 45H695M40 90H695M40 135H695M40 180H695M40 225H695"/></g><path d="M52 144 177 105 302 117 427 78 552 69 677 38" fill="none" stroke="#06ab79" stroke-width="4" stroke-linecap="round"/><path d="M52 181 177 166 302 147 427 159 552 120 677 97" fill="none" stroke="#6397e0" stroke-width="4" stroke-linecap="round"/><g fill="#5e6e84" text-anchor="middle" font-size="13"><text x="52" y="245">7月</text><text x="177" y="245">8月</text><text x="302" y="245">9月</text><text x="427" y="245">10月</text><text x="552" y="245">11月</text><text x="677" y="245">12月</text></g></svg>';
  window.addEventListener("hashchange", route);

  const fileName = new URL(location.href).searchParams.get("workbook");
  if (fileName && !workbooks.some(file => file.name === fileName)) {
    const category = /应收|回款|欠款|账龄/.test(fileName) ? "receivable" : /费用|报销|预算/.test(fileName) ? "expense" : "bank";
    workbooks.unshift({ name: fileName, category });
  }
  renderWorkbooks(Math.max(0, workbooks.findIndex(file => file.name === fileName)));
  renderHistory();
  renderTasks();
  renderMetrics();
  renderApps();
  paintIcons();
  route();
})();
