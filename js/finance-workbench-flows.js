(() => {
  "use strict";

  const reportGroups = [
    {
      menu: ["流水登记", "流水处理", "平台利润", "设置"],
      tabs: ["资料上传", "记账审核", "账务报表", "登记记录"],
      reports: ["日余额", "月度收支"],
      totals: [["收入人民币", "601,060"], ["支出人民币", "505,197"], ["净收入", "95,863"], ["待审核", "5 笔"]],
      columns: ["类型", "流水笔数", "收入", "支出"],
      rows: [
        ["销售回款", 12, "601,060", "—"],
        ["采购付款", 34, "—", "377,912"],
        ["薪酬福利", 3, "—", "68,813"],
        ["税费支出", 3, "—", "11,692"],
        ["其他支出", 4, "—", "46,780"]
      ],
      alternate: [["11月26日", 7, "38,000", "25,208"], ["11月27日", 4, "16,600", "9,012"], ["11月28日", 9, "72,100", "65,220"]],
      alternateColumns: ["日期", "流水笔数", "收入", "支出"]
    },
    {
      menu: ["渠道对账", "差异处理", "历史记录", "设置"],
      tabs: ["资料上传", "对账审核", "对账报表", "对账记录"],
      reports: ["账套汇总", "差异明细"],
      totals: [["本期记录", "126 笔"], ["已匹配", "119 笔"], ["待复核", "7 笔"], ["未匹配金额", "3,280"]],
      columns: ["渠道", "来源金额", "账面金额", "差额"],
      rows: [["微信收款", "58,300", "58,300", "0"], ["支付宝", "19,480", "18,200", "1,280"], ["银行转账", "92,700", "90,700", "2,000"]],
      alternate: [["直营网店", 45, 43, 2], ["电商平台", 81, 76, 5]],
      alternateColumns: ["账套", "记录", "已匹配", "待复核"]
    },
    {
      menu: ["费用归集", "科目管理", "费用分析", "设置"],
      tabs: ["资料上传", "分类复核", "费用台账", "归集记录"],
      reports: ["按部门", "按科目"],
      totals: [["费用合计", "131,285"], ["报销记录", "92 笔"], ["已归类", "87 笔"], ["待复核", "5 笔"]],
      columns: ["科目", "部门", "笔数", "金额"],
      rows: [["差旅费", "销售部", 31, "52,600"], ["办公费", "行政部", 28, "23,485"], ["技术服务费", "研发部", 33, "55,200"]],
      alternate: [["销售部", 31, "52,600"], ["行政部", 28, "23,485"], ["研发部", 33, "55,200"]],
      alternateColumns: ["部门", "笔数", "金额"]
    },
    {
      menu: ["应收账龄", "客户明细", "逾期跟踪", "设置"],
      tabs: ["资料上传", "口径配置", "账龄报表", "处理记录"],
      reports: ["客户明细", "账龄区间"],
      totals: [["应收余额", "238,420"], ["未逾期", "195,740"], ["逾期金额", "42,680"], ["逾期客户", "5 家"]],
      columns: ["账龄区间", "客户数", "应收金额", "占比"],
      rows: [["未逾期", 14, "195,740", "82.10%"], ["1–30天", 3, "26,300", "11.03%"], ["31–60天", 2, "16,380", "6.87%"]],
      alternate: [["客户 A", "195,740", "未逾期"], ["客户 B", "26,300", "1–30天"], ["客户 C", "16,380", "31–60天"]],
      alternateColumns: ["客户", "金额", "账龄"]
    },
    {
      menu: ["税务数据", "单据核验", "税负分析", "设置"], tabs: ["资料上传", "发票审核", "税务汇总", "处理记录"],
      reports: ["进销项", "税金归集"], totals: [["入账发票", "64 张"], ["进项税额", "36,400"], ["销项税额", "48,460"], ["待复核", "7 张"]],
      columns: ["税种", "明细数", "金额"], rows: [["增值税", 50, "12,060"], ["附加税", 14, "1,086"]]
    },
    {
      menu: ["预算执行", "预算台账", "差异分析", "设置"], tabs: ["资料上传", "预算复核", "执行报表", "处理记录"],
      reports: ["按科目", "按部门"], totals: [["预算金额", "825,000"], ["实际支出", "695,000"], ["剩余预算", "130,000"], ["执行率", "84.2%"]],
      columns: ["部门", "预算金额", "实际金额", "差额"], rows: [["销售部", "385,000", "326,000", "59,000"], ["研发部", "310,000", "295,000", "15,000"], ["行政部", "130,000", "74,000", "56,000"]]
    },
    {
      menu: ["成本利润", "成本明细", "利润分析", "设置"], tabs: ["资料上传", "成本复核", "利润报表", "处理记录"],
      reports: ["按产品", "按项目"], totals: [["营业收入", "601,060"], ["直接成本", "321,000"], ["毛利润", "280,060"], ["毛利率", "46.6%"]],
      columns: ["产品", "收入", "成本", "毛利"], rows: [["产品 A", "372,300", "195,200", "177,100"], ["产品 B", "228,760", "125,800", "102,960"]]
    }
  ];

  const sampleSheets = {
    bank: [
      ["交易日期", "账户", "对方户名", "摘要", "收入", "支出"],
      ["2026-11-03", "基本户", "上海恒远贸易", "销售回款", "68,500.00", "—"],
      ["2026-11-05", "基本户", "华南供应链", "采购付款", "—", "32,680.00"],
      ["2026-11-08", "一般户", "北辰商贸", "销售回款", "42,350.00", "—"],
      ["2026-11-12", "基本户", "广粤配件", "采购付款", "—", "19,470.00"],
      ["2026-11-18", "一般户", "薪资代发", "发放薪酬", "—", "68,813.00"],
      ["2026-11-23", "基本户", "电子税务局", "缴纳税费", "—", "11,692.00"]
    ],
    expense: [["报销日期", "部门", "申请人", "费用科目", "金额"], ["2026-12-03", "销售部", "赵宁", "差旅费", "2,780.00"], ["2026-12-05", "行政部", "李小财", "办公费", "725.00"], ["2026-12-07", "研发部", "陈宇", "技术服务费", "18,600.00"]],
    receivable: [["客户", "账款日期", "到期日", "应收金额", "未收余额"], ["客户 A", "2026-11-08", "2026-12-30", "195,740", "195,740"], ["客户 B", "2026-10-26", "2026-11-28", "26,300", "26,300"], ["客户 C", "2026-10-02", "2026-10-30", "16,380", "16,380"]]
  };
  const fallbackReport = {
    menu: ["业务处理", "处理记录", "设置"], tabs: ["资料上传", "数据复核", "业务报表", "处理记录"],
    reports: ["业务汇总"], totals: [["导入记录", "0"], ["待处理", "0"], ["已处理", "0"], ["待复核", "0"]],
    columns: ["业务日期", "业务对象", "处理状态", "备注"], rows: []
  };

  window.createFinanceWorkbenchFlows = function ({
    state, persist, byId, escape, icon, paintIcons, appAt, allApps, currentWorkbook, recordApp, renderHistory
  }) {
    const sessions = state.sessions ??= {};
    const sessionView = byId("conversation-workspace");
    const appView = byId("application-workspace");
    const feed = byId("conversation-feed");
    const right = byId("conversation-document");
    const prompt = byId("follow-up");
    const composer = byId("conversation-composer");
    const sections = { session: /^session\/([a-z0-9-]+)$/i, application: /^application\/(\d+)$/ };
    let selectedSession;
    let selectedApp;
    let applicationState;
    let pendingTurn;
    let resultView = false;
    let appFiles = new Map();

    function historyTitle(promptText) {
      return promptText.replace(/^基于《[^》]+》，?/, "").trim().slice(0, 23) || "财务会话";
    }

    function newSession(mode, title, initial, extra = {}) {
      const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
      const entry = { id, mode, title, turns: initial ? [initial] : [], ...extra };
      sessions[id] = entry;
      state.history = [id, ...state.history].slice(0, 15);
      persist();
      renderHistory();
      location.hash = "session/" + id;
      return entry;
    }

    function startTask(text, title = "") {
      const file = currentWorkbook();
      const entry = newSession("workbook", title || historyTitle(text), text, {
        workbook: file.name,
        category: file.category
      });
      markPending(entry);
    }

    function markPending(entry) {
      const turn = entry.turns.length - 1;
      pendingTurn = { id: entry.id, index: turn };
      setTimeout(() => {
        if (pendingTurn?.id !== entry.id || pendingTurn.index !== turn) return;
        pendingTurn = null;
        if (selectedSession?.id === entry.id) renderSession();
      }, 620);
    }

    function startCreate(index, editing = false) {
      const app = Number.isInteger(index) ? appAt(index) : null;
      if (editing && !app) return;
      const mode = editing ? "edit" : app ? "template" : "blank";
      const title = editing ? "修改" + app[0] : app ? "用模板创建应用" : "创建财务应用";
      newSession(mode, title, "", { template: index, ...(editing ? { appIndex: index } : {}) });
    }

    function openHistory(value) {
      if (sessions[value]) {
        location.hash = "session/" + value;
        return;
      }
      const file = currentWorkbook();
      newSession("workbook", value, value, { workbook: file.name, category: file.category });
    }

    function openApplication(index) {
      if (!appAt(index)) return;
      recordApp(index);
      location.hash = "application/" + index;
    }

    function route(hash) {
      const conversation = hash.match(sections.session);
      const application = hash.match(sections.application);
      const targetSession = conversation && sessions[conversation[1]];
      const targetAppIndex = application ? Number(application[1]) : null;
      const targetApp = targetAppIndex !== null ? appAt(targetAppIndex) : null;
      const screen = targetSession ? "session" : targetApp ? "application" : "";
      document.body.dataset.workbenchScreen = screen;
      sessionView.hidden = screen !== "session";
      appView.hidden = screen !== "application";
      document.querySelector(".sidebar").hidden = screen === "application";
      byId("finance-workbench").hidden = Boolean(screen);

      if (screen === "session") {
        if (selectedSession?.id !== targetSession.id) {
          resultView = Boolean(targetSession.openResult);
          prompt.value = "";
        }
        selectedSession = targetSession;
        selectedApp = null;
        renderSession();
        prompt.focus();
      } else {
        selectedSession = null;
      }
      if (screen === "application") {
        if (selectedApp !== targetAppIndex) {
          selectedApp = targetAppIndex;
          applicationState = { module: 0, tab: 2, report: 1, month: "2026-11", account: "all", notice: "" };
        }
        renderApplication();
      } else selectedApp = null;
      return screen;
    }

    function cellRows(columns, rows, options = {}) {
      const head = columns.map(label => "<th scope=\"col\">" + escape(label) + "</th>").join("");
      const body = rows.length ? rows.map(row => "<tr>" + row.map(cell => "<td>" + escape(cell) + "</td>").join("") + "</tr>").join("") :
        '<tr><td colspan="' + columns.length + '" class="empty">' + escape(options.empty || "暂无数据") + "</td></tr>";
      return '<table class="data-table"><thead><tr>' + head +
        "</tr></thead><tbody>" + body + "</tbody></table>";
    }

    function renderWorkbook(session) {
      const view = session.id + (resultView ? ":result" : ":source");
      if (right.dataset.editorView === view) return;
      right.dataset.editorView = view;
      right.innerHTML = '<div class="workbook-pane-toolbar"><span class="file-icon">X</span><strong>' + escape(session.workbook) +
        '</strong><button data-flow-action="workbook-tab" aria-pressed="' + !resultView + '">原工作簿</button>' +
        (session.turns.length ? '<button data-flow-action="result-tab" aria-pressed="' + resultView + '">结果预览</button>' : "") + "</div>";
      const frame = document.createElement("iframe");
      frame.className = "workbook-editor-frame";
      frame.title = resultView ? "WPS 表格 · 结果预览" : "WPS 表格 · " + session.workbook;
      const original = !resultView && window.frameElement?.getFinanceWorkbook?.(session.workbook);
      if (original) frame.financeEditorTab = original;
      else {
        const report = resultView ? reportForSession(session) : null;
        const data = report ? [report.columns, ...report.rows] : sampleSheets[session.category] || sampleSheets.bank;
        const cells = {};
        data.forEach((row, r) => row.forEach((value, c) => {
          cells[String.fromCharCode(65 + c) + (r + 1)] = value;
        }));
        frame.financeEditorTab = {
          id: "finance-" + view,
          type: "et",
          name: session.workbook,
          doc: { kind: "et", cells, sel: { r: 1, c: 0 }, selRange: null, marks: { 1: "header" }, cellStyles: {}, chartSelected: false }
        };
      }
      frame.src = "index.html?finance-editor=1";
      right.append(frame);
    }

    function reportForSession(session) {
      if (session.resultData) return session.resultData;
      const intention = session.title + " " + session.turns[0];
      if (/对账|收支差异|核销/.test(intention)) return reportGroups[1];
      if (/重复|异常|资金流向/.test(intention)) {
        return {
          columns: ["交易日期", "交易对象", "金额", "复核原因"],
          rows: [["2026-11-05", "华南供应链", "32,680.00", "同日同额，需核对单据"], ["2026-11-12", "广粤配件", "19,470.00", "账目中未找到对应记录"]]
        };
      }
      if (/整理银行流水|流水分类|清洗.*重复记录/.test(intention)) {
        const [columns, ...rows] = sampleSheets.bank;
        return { columns: [...columns, "分类"], rows: rows.map(row => [...row, row[3]]) };
      }
      return reportGroups[({ bank: 0, expense: 2, receivable: 3 })[session.category] ?? 0];
    }

    function draftName(session) {
      if (Number.isInteger(session.template)) {
        const title = appAt(session.template)[0];
        return session.mode === "edit" ? title : "我的" + title;
      }
      const request = session.turns[0] || "";
      const specified = request.match(/(?:叫作?|命名为)[“「《]?([^”」》。，、,！\n]{2,24})/);
      if (specified) return specified[1].trim();
      if (/账龄|应收/.test(request)) return "我的应收账龄应用";
      if (/对账|匹配/.test(request)) return "我的对账应用";
      if (/报销|费用/.test(request)) return "我的费用应用";
      if (/流水|收支|记账/.test(request)) return "我的记账应用";
      return "我的财务应用";
    }

    function guidance(session) {
      const draft = session.turns.length > 0;
      if (!Number.isInteger(session.template)) {
        return '<section class="panel blueprint"><div class="tile-icon">' + icon("apps") + '</div><h2>' + escape(draft ? draftName(session) : "从空白开始创建") +
          '</h2><p>' + (draft ? "应用草稿已准备好，可以继续补充业务规则，或保存到我的应用。" : "在对话区告诉我你想解决的财务问题，我会在这里展示应用草稿。") +
          '</p><div class="blueprint-steps"><div><strong>数据来源</strong>上传工作簿或指定台账</div><div><strong>处理规则</strong>定义字段、口径与校验方式</div><div><strong>输出结果</strong>生成明细或业务报表</div></div>' +
          (draft ? '<button class="primary-button" data-flow-action="save">保存并打开应用</button>' : "") + "</section>";
      }
      const report = definition(session.template);
      const [name, description] = appAt(session.template);
      return '<div class="document-toolbar"><h2>' + escape(session.mode === "edit" ? name : "模板预览 · " + name) + '</h2></div><section class="panel blueprint"><h2>' +
        escape(report.menu[0]) + "</h2><p>" + escape(description) + '</p><div class="blueprint-steps">' +
        report.tabs.map(tab => "<div>" + escape(tab) + "</div>").join("") + '</div><div class="app-table-wrap">' +
        cellRows(report.columns, report.rows.slice(0, 3)) + "</div>" +
        (session.mode === "edit" && !draft ? "" : '<div class="app-actions"><button class="primary-button" data-flow-action="save">' +
          (session.mode === "edit" ? "保存修改" : "保存并打开应用") + "</button></div>") + "</section>";
    }

    function renderAgent(session, text, index) {
      const isWorkbook = session.mode === "workbook";
      const pending = pendingTurn?.id === session.id && pendingTurn.index === index;
      const steps = isWorkbook ? ["读取工作簿和当前数据范围", "根据任务检查字段和业务口径", "整理结果，保留需要复核的明细"] :
        ["整理应用需求", "配置页面和处理步骤", "准备可预览的应用草稿"];
      const next = isWorkbook ? ["说明处理口径", "列出需要人工复核的项目"] : ["增加人工审核环节", "补充报表筛选条件"];
      const resultName = isWorkbook ? session.title + " · 结果预览" : draftName(session);
      const report = isWorkbook ? reportForSession(session) : null;
      const copy = isWorkbook ?
        (index ? "已按本轮要求更新演示结果，可在右侧查看。" : "已整理这项任务的演示结果。你可以预览明细，再补充需要调整的口径。") :
        (index ? "已将本轮业务口径加入应用草稿。" : "已整理应用结构，右侧可以预览页面和处理流程。");
      const summary = '<article class="message-agent"><div class="message-agent-header">' + icon("sparkles") + '灵犀</div><details class="agent-progress"' +
        (pending ? " open" : "") + "><summary>" + (pending ? "正在处理…" : "已完成 · 查看执行过程") + "</summary><ul>" +
        steps.map(step => "<li>" + step + "</li>").join("") + "</ul></details>";
      if (pending) return summary + "</article>";
      return summary + "<p>" + copy + '</p><div class="agent-result"><div class="result-meta">' + icon(isWorkbook ? "book" : "apps") +
        (isWorkbook ? "工作表预览" : "应用草稿") + "</div><strong>" + escape(resultName) + "</strong><div>" +
        (isWorkbook ? escape(report.columns.join(" · ")) : escape(text.slice(0, 75))) + '</div><button class="text-button accent" data-flow-action="' +
        (isWorkbook ? "result-tab" : "save") + '">' + (isWorkbook ? "查看结果 →" : "保存并打开应用 →") +
        '</button></div><div class="agent-choices">' + next.map(item => '<button data-flow-action="suggestion" data-value="' + item + '">' + item + "</button>").join("") + "</div></article>";
    }

    function renderSession() {
      const session = selectedSession;
      if (!session) return;
      byId("conversation-title").textContent = session.title;
      prompt.placeholder = session.mode === "workbook" ? "继续提问或补充业务口径…" : "描述应用需要处理的数据、规则和交付结果…";
      const agentHello = session.mode === "workbook" ? "" : '<article class="message-agent"><div class="message-agent-header">' + icon("sparkles") +
        "灵犀</div><p>" + (session.mode === "blank" ? "你想搭建一个怎样的财务应用？可以从一项经常重复的工作说起。" :
          session.mode === "edit" ? "你想调整这个应用的哪个页面或业务规则？" : "这个模板可以直接保存，也可以先告诉我需要调整的地方。") + "</p></article>";
      feed.innerHTML = agentHello + session.turns.map((message, index) =>
        '<div class="message-user">' + escape(message) + "</div>" + renderAgent(session, message, index)
      ).join("");
      if (session.mode === "workbook") {
        renderWorkbook(session);
      } else {
        delete right.dataset.editorView;
        right.innerHTML = guidance(session);
      }
      paintIcons(sessionView);
      feed.scrollTop = feed.scrollHeight;
    }

    function saveApplication() {
      const session = selectedSession;
      if (session.mode === "workbook" || (session.mode === "blank" && !session.turns.length)) return;
      const template = Number.isInteger(session.template) ? session.template : null;
      const templateApp = template !== null ? appAt(template) : null;
      const retainedRules = session.turns.filter(Boolean).join(" / ");
      const description = retainedRules || templateApp?.[1] || "自定义财务应用";
      if (session.mode === "edit" && session.appIndex >= reportGroups.length) {
        const custom = state.customApps[session.appIndex - reportGroups.length];
        custom[1] = description;
        custom[6] = "v1." + ((Number(custom[6]?.split(".")[1]) || 0) + 1);
        persist();
        openApplication(session.appIndex);
        return;
      }

      const group = template !== null ? (templateApp[5] ?? (template < reportGroups.length ? template : null)) :
        /账龄|应收/.test(description) ? 3 : /对账|匹配/.test(description) ? 1 : /费用|报销/.test(description) ? 2 : /流水|收支|记账/.test(description) ? 0 : null;
      const name = draftName(session);
      state.customApps.push([name, description, templateApp?.[2] || "apps", templateApp?.[3] || "", templateApp?.[4] || "bars", group, "v1.0"]);
      persist();
      openApplication(allApps().length - 1);
    }

    function definition(index) {
      const app = appAt(index);
      const template = app?.[5];
      return reportGroups[index < reportGroups.length ? index : template] || fallbackReport;
    }

    function reportData(report) {
      const alternate = applicationState.report === 0 && report.alternate;
      const columns = alternate ? report.alternateColumns : report.columns;
      const rows = alternate || report.rows;
      if (applicationState.month !== "2026-11") return [columns, []];
      if (applicationState.account !== "all") return [columns, rows.filter((_, i) => i % 2 === Number(applicationState.account))];
      return [columns, rows];
    }

    function reportContent(report) {
      const [columns, rows] = reportData(report);
      const values = (applicationState.month === "2026-11" && applicationState.account === "all") ? report.totals :
        report.totals.map(([label]) => [label, "—"]);
      return '<section class="panel application-report"><div class="report-switch">' + report.reports.map((label, index) =>
        '<button data-flow-action="report" data-value="' + index + '" aria-pressed="' + (Math.min(applicationState.report, report.reports.length - 1) === index) + '">' + escape(label) + "</button>"
      ).join("") + '</div><form class="report-controls" id="report-controls"><input type="month" name="month" aria-label="月份" value="' +
        escape(applicationState.month) + '"><select name="account" aria-label="账户"><option value="all">全部账户</option><option value="0"' +
        (applicationState.account === "0" ? " selected" : "") + '>基本户</option><option value="1"' +
        (applicationState.account === "1" ? " selected" : "") + '>一般户</option></select><span>CNY</span><button class="primary-button">查询报表</button></form><div class="app-kpis">' +
        values.map(([label, value], i) => '<article class="app-kpi"><span class="tile-icon ' + ["", "orange", "blue", "purple"][i] +
          '">' + icon(["db", "book", "chart", "clock"][i]) + "</span><div><label>" + escape(label) + "</label><strong>" + escape(value) + "</strong></div></article>"
        ).join("") + '</div><div class="app-table-wrap">' + cellRows(columns, rows) +
        '</div><div class="app-actions"><button class="outline-button" data-flow-action="export">↓ 导出 Excel</button><button class="outline-button" data-flow-action="open-result">▦ 在表格中打开</button></div><p class="app-status" aria-live="polite">' +
        escape(applicationState.notice) + "</p></section>";
    }

    function renderApplication() {
      const index = selectedApp;
      if (index === null) return;
      const [name, description, symbol, , , , version] = appAt(index);
      const report = definition(index);
      const module = report.menu[applicationState.module];
      const activeTab = report.tabs[applicationState.tab];
      const navIcon = [symbol, "match", "chart", "apps"];
      let content;
      if (module === "设置") {
        content = '<section class="panel application-simple"><h2>应用设置</h2><p>' + escape(description) +
          '</p><button class="outline-button" data-flow-action="edit">用 AI 修改应用</button></section>';
      } else if (applicationState.tab === 0) {
        content = '<section class="panel application-simple"><h2>' + escape(activeTab) +
          '</h2><p>选择要登记的工作簿或明细文件。</p><input type="file" id="app-file" accept=".xlsx,.xls,.csv"><p aria-live="polite">' +
          escape(appFiles.get(index) || "") + "</p></section>";
      } else if (applicationState.tab === 2) {
        content = reportContent(report);
      } else {
        content = '<section class="panel application-simple"><h2>' + escape(activeTab) + '</h2><div class="app-table-wrap">' +
          cellRows(report.columns, report.rows.slice(0, 3)) + "</div></section>";
      }
      appView.innerHTML = '<header class="application-breadcrumb"><a href="#apps">← 财务工作台</a><span aria-hidden="true">›</span><strong>' +
        escape(name) + '</strong><button class="text-button accent" data-flow-action="edit">' + icon("sparkles") +
        'AI 修改应用</button><button class="text-button" data-flow-action="favorite">' + (state.favorites.includes(index) ? "取消收藏" : "收藏") +
        '</button></header><div class="application-layout"><aside class="application-menu"><div class="application-brand"><span class="tile-icon">' +
        icon(symbol) + "</span><strong>" + escape(name) + "</strong></div>" + report.menu.map((item, i) =>
          '<button data-flow-action="module" data-value="' + i + '" aria-current="' + (i === applicationState.module) + '">' + icon(navIcon[i]) + escape(item) + "</button>"
        ).join("") + '<p class="application-version">' + (index < reportGroups.length ? "财务应用" : "个人应用 " + escape(version || "v1.0")) +
        '</p></aside><section class="application-main"><header class="application-title"><h1>' + escape(module) + '</h1><div class="hero-art" aria-hidden="true"><div class="art-sheet"><div></div><i></i><i></i><i></i><i></i></div><div class="art-calculator"></div></div></header><nav class="application-tabs" aria-label="应用页面">' +
        (module === "设置" ? "" : report.tabs.map((item, i) =>
          '<button data-flow-action="app-page" data-value="' + i + '" aria-current="' + (i === applicationState.tab) + '">' + escape(item) + "</button>").join("")) +
        "</nav>" + content + "</section></div>";
      paintIcons(appView);
    }

    function exportReport() {
      const [columns, rows] = reportData(definition(selectedApp));
      const sheet = [columns, ...rows].map(row => "<Row>" + row.map(cell =>
        '<Cell><Data ss:Type="' + (typeof cell === "number" ? "Number" : "String") + '">' + escape(cell) + "</Data></Cell>"
      ).join("") + "</Row>").join("");
      const xml = '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="财务报表"><Table>' +
        sheet + "</Table></Worksheet></Workbook>";
      const url = URL.createObjectURL(new Blob([xml], { type: "application/vnd.ms-excel" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = appAt(selectedApp)[0] + ".xls";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    composer.addEventListener("submit", event => {
      event.preventDefault();
      const text = prompt.value.trim();
      if (!text || !selectedSession) return;
      selectedSession.turns.push(text);
      persist();
      prompt.value = "";
      markPending(selectedSession);
      renderSession();
      prompt.focus();
    });

    sessionView.addEventListener("click", event => {
      const action = event.target.closest("[data-flow-action]")?.dataset;
      if (!action || !selectedSession) return;
      if (action.flowAction === "save") saveApplication();
      else if (action.flowAction === "result-tab" || action.flowAction === "workbook-tab") {
        resultView = action.flowAction === "result-tab";
        renderSession();
      } else if (action.flowAction === "suggestion") {
        prompt.value = action.value;
        prompt.focus();
      }
    });

    appView.addEventListener("submit", event => {
      if (event.target.id !== "report-controls") return;
      event.preventDefault();
      const form = new FormData(event.target);
      applicationState.month = form.get("month") || "2026-11";
      applicationState.account = form.get("account");
      applicationState.notice = "已按所选条件查询报表";
      renderApplication();
    });

    appView.addEventListener("change", event => {
      if (event.target.id !== "app-file" || !event.target.files[0]) return;
      appFiles.set(selectedApp, event.target.files[0].name);
      renderApplication();
    });

    appView.addEventListener("click", event => {
      const settings = event.target.closest("[data-flow-action]")?.dataset;
      if (!settings || selectedApp === null) return;
      const { flowAction, value } = settings;
      const index = selectedApp;
      if (flowAction === "module") {
        applicationState.module = Number(value);
        applicationState.tab = applicationState.module === 1 ? 1 : 2;
      } else if (flowAction === "app-page") applicationState.tab = Number(value);
      else if (flowAction === "report") applicationState.report = Number(value);
      else if (flowAction === "edit") {
        startCreate(index, true);
        return;
      } else if (flowAction === "favorite") {
        state.favorites = state.favorites.includes(index) ? state.favorites.filter(i => i !== index) : [...state.favorites, index];
        persist();
      } else if (flowAction === "export") {
        exportReport();
        return;
      } else if (flowAction === "open-result") {
        const name = appAt(index)[0];
        const [columns, rows] = reportData(definition(index));
        newSession("workbook", name + " · 报表", "在表格中打开报表", {
          workbook: name + "报表.xls", category: "bank", openResult: true, resultData: { columns, rows }
        });
        return;
      }
      renderApplication();
    });

    return { route, startTask, startCreate, openHistory, openApplication, titleFor: value => sessions[value]?.title || value };
  };
})();
