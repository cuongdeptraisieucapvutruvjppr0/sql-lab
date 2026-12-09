import { exercises, levels } from "./exercises.js?v=12";

const PGLITE_CDN = "https://cdn.jsdelivr.net/npm/@electric-sql/pglite/dist/index.js";
const $ = (selector) => document.querySelector(selector);
const STORAGE = {
  done: "sql-lab-done-sales-v1",
  drafts: "sql-lab-drafts-sales-v1",
  accepted: "sql-lab-accepted-sales-v1",
  filter: "sql-lab-filter-v1"
};
const readJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
let done = new Set(readJson(STORAGE.done, []));
let drafts = readJson(STORAGE.drafts, {});
const acceptedSql = readJson(STORAGE.accepted, null) ?? Object.fromEntries(
  [...done].filter(id => drafts[id]?.trim()).map(id => [id, drafts[id]])
);
localStorage.setItem(STORAGE.accepted, JSON.stringify(acceptedSql));
let draftSaveTimer;
let activeFilter = localStorage.getItem(STORAGE.filter) || "Tất cả";
let currentExercise = exercises[0];
let db;
let databaseWork = Promise.resolve();
let databaseVersion = 0;

function saveProgress() {
  localStorage.setItem(STORAGE.done, JSON.stringify([...done]));
  saveDrafts();
  updateProgress();
}

function saveDrafts() {
  clearTimeout(draftSaveTimer);
  draftSaveTimer = undefined;
  localStorage.setItem(STORAGE.drafts, JSON.stringify(drafts));
}

function flushDrafts() {
  if (draftSaveTimer !== undefined) saveDrafts();
}

function updateProgress() {
  const count = exercises.filter(exercise => done.has(exercise.id)).length;
  $("#progressText").textContent = `${count} / ${exercises.length}`;
  $("#progressBar").style.width = `${count / exercises.length * 100}%`;
  const completed = done.has(currentExercise.id);
  $("#lessonStatus").hidden = !completed;
  $("#viewAnswer").hidden = !completed;

}

function renderFilters() {
  const filters = ["Tất cả", ...levels];
  $("#filters").replaceChildren(...filters.map((filter) => {
    const button = document.createElement("button");
    button.className = `filter${activeFilter === filter ? " active" : ""}`;
    button.setAttribute("aria-pressed", String(activeFilter === filter));
    const count = filter === "Tất cả" ? exercises.length : exercises.filter(exercise => exercise.level === filter).length;
    button.textContent = filter + " · " + count;
    button.setAttribute("aria-label", filter + ", " + count + " bài");
    button.addEventListener("click", () => {
      activeFilter = filter;
      localStorage.setItem(STORAGE.filter, activeFilter);
      renderFilters();
      renderTopics();
      renderExerciseList();
    });
    return button;
  }));
}

function orderedLevels() {
  return $("#difficultyOrder").value === "hard-first" ? [...levels].reverse() : levels;
}

function matchesLevel(exercise) {
  return activeFilter === "Tất cả" || exercise.level === activeFilter;
}

function renderTopics() {
  const select = $("#topicSelect");
  const available = exercises.filter(matchesLevel);
  select.replaceChildren(new Option("Tất cả chủ đề", ""));
  for (const level of orderedLevels()) {
    const topics = new Map();
    for (const exercise of available.filter(exercise => exercise.level === level)) {
      topics.set(exercise.topic, (topics.get(exercise.topic) ?? 0) + 1);
    }
    if (!topics.size) continue;
    const group = document.createElement("optgroup");
    group.label = level + " · " + [...topics.values()].reduce((total, count) => total + count, 0) + " bài";
    for (const [topic, count] of topics) group.append(new Option(topic + " · " + count + " bài", topic));
    select.append(group);
  }
  if (!available.some(exercise => exercise.topic === selectedTopic)) selectedTopic = "";
  select.value = selectedTopic;
}

function renderExerciseList() {
  const visible = orderedLevels().flatMap(level => exercises.filter(exercise =>
    exercise.level === level && matchesLevel(exercise) && (!selectedTopic || exercise.topic === selectedTopic)
  ));
  $("#listCount").textContent = visible.length;
  const nodes = visible.map((exercise) => {
    const button = document.createElement("button");
    button.className = `exercise${currentExercise.id === exercise.id ? " selected" : ""}${done.has(exercise.id) ? " done" : ""}`;
    const number = document.createElement("span");
    number.className = "ex-number";
    number.textContent = String(exercise.position).padStart(3, "0");
    const label = document.createElement("span");
    label.textContent = exercise.title;
    button.append(number, label);
    if (done.has(exercise.id)) {
      const status = document.createElement("span");
      status.className = "done-label";
      status.textContent = "✓ Đã làm";
      button.append(status);
    }
    button.addEventListener("click", () => selectExercise(exercise));
    return button;
  });
  const list = $("#exerciseList");
  list.replaceChildren();
  const topicCounts = new Map();
  for (const { topic } of visible) topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
  let previousTopic;
  visible.forEach((exercise, index) => {
    if (exercise.topic !== previousTopic) {
      const heading = document.createElement("h2");
      heading.className = "topic-heading";
      heading.textContent = exercise.topic + " · " + topicCounts.get(exercise.topic) + " bài";
      list.append(heading);
      previousTopic = exercise.topic;
    }
    list.append(nodes[index]);
  });
  if (!visible.length) list.textContent = "Không tìm thấy bài phù hợp.";
}

function selectExercise(exercise, loadData = exercise.id !== currentExercise.id) {
  if (loadData) {
    $(".lesson-data").scrollTop = 0;
    $("#output").scrollTop = 0;
    $("#rowCount").textContent = "";
    const placeholder = document.createElement("div");
    placeholder.className = "empty-output";
    placeholder.textContent = done.has(exercise.id)
      ? "Bạn đã hoàn thành bài này."
      : "Chạy truy vấn để xem kết quả của bài này.";
    $("#output").replaceChildren(placeholder);
  }
  currentExercise = exercise;
  $("#eyebrowText").textContent = `Bài ${String(exercise.position).padStart(3, "0")} · ${exercise.level}`;
  $("#exerciseTitle").textContent = exercise.title;
  $("#exerciseDataContext").textContent = exercise.dataContext;
  $("#exerciseContext").textContent = exercise.context;
  renderExamples();
  $("#topicPill").textContent = exercise.topic;
  $("#difficultyPill").textContent = exercise.difficulty;
  if (loadData) $("#sqlEditor").value = done.has(exercise.id) ? "" : (drafts[exercise.id] || "");
  updateEditor();
  closeSuggestions();
  updateProgress();
  renderExerciseList();
  if (loadData) loadExerciseDatabase(exercise);
}

const sqlKeywords = new Set(("SELECT FROM WHERE JOIN LEFT RIGHT FULL INNER OUTER CROSS ON USING AS AND OR NOT NULL TRUE FALSE IS IN EXISTS BETWEEN LIKE ILIKE DISTINCT GROUP BY HAVING ORDER ASC DESC NULLS FIRST LAST LIMIT OFFSET FETCH WITH RECURSIVE UNION INTERSECT EXCEPT ALL CASE WHEN THEN ELSE END OVER PARTITION ROWS RANGE UNBOUNDED PRECEDING FOLLOWING CURRENT ROW FILTER WINDOW INSERT INTO VALUES UPDATE SET DELETE RETURNING CREATE ALTER DROP TABLE VIEW INDEX PRIMARY KEY FOREIGN REFERENCES DEFAULT CHECK UNIQUE TRUNCATE BEGIN COMMIT ROLLBACK CAST COUNT SUM AVG MIN MAX COALESCE NULLIF EXTRACT DATE_TRUNC ROW_NUMBER RANK DENSE_RANK LAG LEAD").split(" "));
const sqlTokens = /(?<comment>--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<string>\$([a-z_][\w]*)?\$[\s\S]*?(?:\$\2\$|$)|'(?:''|[^'])*(?:'|$))|"(?:""|[^"])*(?:"|$)|(?<number>\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(?<word>[a-z_][\w$]*)/gi;

let suggestions = [];
let selectedSuggestion = 0;
const suggestionMeasure = document.createElement("canvas").getContext("2d");

function closeSuggestions() {
  suggestions = [];
  $("#sqlSuggestions").hidden = true;
  $("#sqlEditor").removeAttribute("aria-activedescendant");
}

function insideSqlLiteral(editor) {
  const cursor = editor.selectionStart;
  let last;
  for (const token of editor.value.matchAll(sqlTokens)) {
    if (token.index >= cursor) break;
    if (token.index + token[0].length > cursor && (token.groups.string || token.groups.comment || token[0].startsWith('"'))) return true;
    last = token;
  }
  return !!last && last.index + last[0].length === cursor && (
    /^--/.test(last[0]) ||
    /^\/\*/.test(last[0]) && !last[0].endsWith("*/") ||
    /^['"]/.test(last[0]) && (last[0].length === 1 || !last[0].endsWith(last[0][0]))
  );
}

function completionPrefix(editor) {
  return editor.value.slice(0, editor.selectionStart).match(/[a-z_][\w$]*$/i)?.[0] ?? "";
}

function selectSuggestion(index) {
  selectedSuggestion = index;
  const list = $("#sqlSuggestions");
  for (const [position, option] of [...list.children].entries()) {
    option.setAttribute("aria-selected", String(position === index));
  }
  $("#sqlEditor").setAttribute("aria-activedescendant", list.children[index].id);
  const option = list.children[index];
  if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
  if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
  }
}

function acceptSuggestion(editor, index) {
  const prefix = completionPrefix(editor);
  const end = editor.selectionEnd + (editor.value.slice(editor.selectionEnd).match(/^[\w$]+/)?.[0].length ?? 0);
  editor.setRangeText(suggestions[index], editor.selectionStart - prefix.length, end, "end");
  editor.dispatchEvent(new Event("input", { bubbles: true }));
  closeSuggestions();
}

function positionSuggestions(editor) {
  const list = $("#sqlSuggestions");
  if (list.hidden) return;
  const rect = editor.getBoundingClientRect();
  const style = getComputedStyle(editor);
  const lines = editor.value.slice(0, editor.selectionStart).split("\n");
  suggestionMeasure.font = `${style.fontSize} ${style.fontFamily}`;
  const tabWidth = suggestionMeasure.measureText(" ").width * Number(style.tabSize);
  const width = lines.at(-1).split("\t").reduce((offset, part, index) =>
    (index ? offset + tabWidth - offset % tabWidth : offset) + suggestionMeasure.measureText(part).width, 0);
  const caretX = rect.left + parseFloat(style.paddingLeft) + width - editor.scrollLeft;
  const lineBottom = rect.top + parseFloat(style.paddingTop) + lines.length * parseFloat(style.lineHeight) - editor.scrollTop;
  const top = Math.min(rect.bottom, Math.max(rect.top, lineBottom)) + 4;
  list.style.top = top + "px";
  list.style.left = Math.max(8, Math.min(caretX, innerWidth - list.offsetWidth - 8)) + "px";
  list.style.maxHeight = Math.max(0, Math.min(230, innerHeight - top - 8)) + "px";
}

function qualifiedColumns(editor) {
  const qualifier = editor.value.slice(0, editor.selectionStart)
    .match(/\b([a-z_][\w$]*)\s*\.\s*(?:[a-z_][\w$]*)?$/i)?.[1].toLowerCase();
  if (!qualifier) return null;

  const sql = editor.value.replace(sqlTokens, (...match) => {
    const { string, comment } = match.at(-1);
    return string || comment ? " ".repeat(match[0].length) : match[0];
  });
  const sources = /\b(?:FROM|JOIN|UPDATE|INTO)\s+(?:[a-z_][\w$]*\s*\.\s*)?([a-z_][\w$]*)(?=(?:\s+(?:AS\s+)?([a-z_][\w$]*))?)/gi;
  let table = qualifier;
  for (const [, source, alias] of sql.matchAll(sources)) {
    if (alias?.toLowerCase() === qualifier && !sqlKeywords.has(alias.toUpperCase())) {
      table = source.toLowerCase();
      break;
    }
  }
  return inputSamples.get(table)?.fields.map(field => field.name) ?? [];
}

function updateSuggestions(editor) {
  const prefix = completionPrefix(editor).toUpperCase();
  if (editor.selectionStart !== editor.selectionEnd || insideSqlLiteral(editor)) {
    closeSuggestions();
    return;
  }
  const tableNames = currentExercise.tables.map(table => table.name);
  const candidates = qualifiedColumns(editor) ?? (prefix ? [...sqlKeywords, ...tableNames] : [...tableNames, ...sqlKeywords]);
  const matches = candidates
    .filter(word => word.toUpperCase().startsWith(prefix) && word.toUpperCase() !== prefix)
    .slice(0, 7);
  if (!matches.length) {
    closeSuggestions();
    return;
  }
  if (matches.length === suggestions.length && matches.every((word, index) => word === suggestions[index])) {
    positionSuggestions(editor);
    return;
  }
  suggestions = matches;
  const list = $("#sqlSuggestions");
  list.replaceChildren(...suggestions.map((word, index) => {
    const option = document.createElement("div");
    option.id = "sql-suggestion-" + index;
    option.setAttribute("role", "option");
    option.textContent = word;
    option.addEventListener("mousedown", event => event.preventDefault());
    option.addEventListener("click", () => acceptSuggestion(editor, index));
    return option;
  }));
  list.hidden = false;
  positionSuggestions(editor);
  selectSuggestion(0);
}

function pairSqlCharacters(event) {
  const editor = event.currentTarget;
  if (event.isComposing || !event.cancelable) return;
  const { selectionStart: start, selectionEnd: end, value } = editor;
  const pair = { "(": ")", "'": "'" };
  if (event.inputType === "deleteContentBackward" && start === end && pair[value[start - 1]] === value[start] && start < value.length) {
    event.preventDefault();
    editor.setRangeText("", start - 1, start + 1, "end");
  } else if (event.inputType === "insertText" && [")", "'"].includes(event.data) && value[start] === event.data && start === end) {
    event.preventDefault();
    editor.setSelectionRange(start + 1, start + 1);
    closeSuggestions();
    return;
  } else if (event.inputType === "insertText" && pair[event.data] && !insideSqlLiteral(editor)) {
    event.preventDefault();
    editor.setRangeText(event.data + value.slice(start, end) + pair[event.data], start, end, "end");
    editor.setSelectionRange(start + 1, end + 1);
  } else {
    return;
  }
  editor.dispatchEvent(new Event("input", { bubbles: true }));
}

function syncEditorScroll() {
  const editor = $("#sqlEditor");
  $("#sqlHighlight").scrollTop = editor.scrollTop;
  $("#sqlHighlight").scrollLeft = editor.scrollLeft;
  $("#lineNums").scrollTop = editor.scrollTop;
}

function updateEditor() {
  const sql = $("#sqlEditor").value;
  const lines = sql.split("\n").length;
  $("#lineNums").textContent = Array.from({ length: lines }, (_, index) => index + 1).join("\n");
  const highlighted = document.createDocumentFragment();
  let end = 0;
  for (const token of sql.matchAll(sqlTokens)) {
    highlighted.append(sql.slice(end, token.index));
    const { comment, string, number, word } = token.groups;
    const kind = comment ? "comment" : string ? "string" : number ? "number"
      : word && sqlKeywords.has(word.toUpperCase()) ? "keyword" : null;
    if (kind) {
      const span = document.createElement("span");
      span.className = "sql-" + kind;
      span.textContent = token[0];
      highlighted.append(span);
    } else {
      highlighted.append(token[0]);
    }
    end = token.index + token[0].length;
  }
  highlighted.append(sql.slice(end), "\u200b");
  $("#sqlHighlight").replaceChildren(highlighted);
  syncEditorScroll();
}

function cellText(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

const POSTGRES_DATE_OID = 1082;
const POSTGRES_TIMESTAMP_OID = 1114;
const POSTGRES_TIMESTAMPTZ_OID = 1184;

function temporalCellText(value, type) {
  const dateOnly = type === POSTGRES_DATE_OID;
  const hasTimeZone = type === POSTGRES_TIMESTAMPTZ_OID;
  const isDateObject = value instanceof Date;
  if (!isDateObject && !dateOnly && !hasTimeZone && type !== POSTGRES_TIMESTAMP_OID) return null;

  const iso = isDateObject ? value.toJSON() : value;
  if (typeof iso !== "string") return null;
  const parts = /^([+-]?\d{4,6})-(\d{2})-(\d{2})(?:[T ](\d{2}:\d{2}:\d{2})(\.\d+)?(Z|[+-]\d{2}(?::?\d{2})?)?)?$/.exec(iso);
  if (!parts) return null;

  const [, year, month, day, time, fraction = "", offset] = parts;
  const date = `${day}/${month}/${year}`;
  if (dateOnly || !time) return date;
  const zone = offset && type !== POSTGRES_TIMESTAMP_OID ? (offset === "Z" ? " UTC" : ` ${offset}`) : "";
  return `${date} ${time}${/^\.0+$/.test(fraction) ? "" : fraction}${zone}`;
}

let selectedTopic = "";
const inputSamples = new Map();
const expectedSamples = new Map();

function renderExamples() {
  const input = $("#sampleInput");
  const output = $("#sampleExpected");
  input.replaceChildren();
  output.replaceChildren();
  for (const { name, description } of currentExercise.tables) {
    const block = document.createElement("section");
    block.className = "sample-block";
    const sample = inputSamples.get(name);
    const title = document.createElement("h3");
    title.textContent = name;
    const context = document.createElement("p");
    context.textContent = description;
    block.append(title, context);
    if (sample) {
      block.append(buildPagedTable(sample.rows, sample.fields));
    }
    input.append(block);
  }
  const expected = expectedSamples.get(currentExercise.id);
  $("#viewAllData").disabled = !expected;
  if (expected) {
    const note = document.createElement("p");
    note.textContent = `${expected.rows.length} dòng trên dữ liệu mẫu.`;
    output.append(note, buildPagedTable(expected.rows, expected.fields));
  } else {
    output.textContent = "Đang nạp dữ liệu mẫu…";
  }
}

function showAllData() {
  const content = $("#allDataContent");
  content.replaceChildren();
  const input = currentExercise.tables.map(({ name }) => [name, inputSamples.get(name)]);
  const expected = expectedSamples.get(currentExercise.id);
  for (const [heading, tables] of [
    ["Dữ liệu đầu vào", input],
    ["Kết quả tham khảo", [["Kết quả", expected]]]
  ]) {
    const label = document.createElement("h2");
    label.textContent = heading;
    const grid = document.createElement("div");
    grid.className = "all-data-grid";
    for (const [name, sample] of tables) {
      if (!sample) continue;
      const block = document.createElement("section");
      const title = document.createElement("h3");
      title.textContent = `${name} · ${sample.rows.length} dòng`;
      const scroller = document.createElement("div");
      scroller.className = "table-scroll";
      scroller.tabIndex = 0;
      scroller.setAttribute("role", "region");
      scroller.setAttribute("aria-label", name);
      const columns = sample.fields.map(field => field.name);
      const columnTypes = new Map(sample.fields.map(field => [field.name, Number(field.dataTypeID)]));
      scroller.append(buildResultTable(sample.rows, columns, columnTypes));
      block.append(title, scroller);
      grid.append(block);
    }
    content.append(label, grid);
  }
  $("#allDataDialog").showModal();
  content.scrollTop = 0;
}
function buildPagedTable(rows, fields, columns = fields.map(field => field.name)) {
  const columnTypes = new Map(fields.map(field => [field.name, Number(field.dataTypeID)]));
  const container = document.createElement("div");
  container.className = "paged-table";
  const pageSize = 5;
  const pageCount = Math.ceil(rows.length / pageSize);
  let page = 0;
  const tableSlot = document.createElement("div");
  tableSlot.className = "table-scroll";
  tableSlot.tabIndex = 0;
  tableSlot.setAttribute("role", "region");
  tableSlot.setAttribute("aria-label", "Bảng dữ liệu có thể cuộn");
  container.append(tableSlot);
  if (pageCount <= 1) {
    tableSlot.append(buildResultTable(rows, columns, columnTypes));
    return container;
  }
  const controls = document.createElement("div");
  controls.className = "table-pagination";
  const previous = document.createElement("button");
  const next = document.createElement("button");
  const status = document.createElement("span");
  status.setAttribute("aria-live", "polite");
  previous.type = next.type = "button";
  previous.className = next.className = "quiet-btn";
  previous.textContent = "‹ Trước";
  next.textContent = "Sau ›";
  function renderPage() {
    const offset = page * pageSize;
    tableSlot.replaceChildren(buildResultTable(rows.slice(offset, offset + pageSize), columns, columnTypes));
    tableSlot.scrollTop = 0;
    previous.disabled = page === 0;
    next.disabled = page === pageCount - 1;
    status.textContent = `${offset + 1}–${Math.min(offset + pageSize, rows.length)} / ${rows.length} dòng`;
  }
  previous.addEventListener("click", () => { page -= 1; renderPage(); });
  next.addEventListener("click", () => { page += 1; renderPage(); });
  controls.append(previous, status, next);
  container.append(controls);
  renderPage();
  return container;
}

function buildResultTable(rows, columns, columnTypes) {
  const table = document.createElement("table");
  table.className = "result-table";
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  columns.forEach((column) => {
    const th = document.createElement("th");
    th.scope = "col";
    if (numericTypes.has(columnTypes.get(column))) th.classList.add("numeric-cell");
    th.textContent = column;
    headerRow.append(th);
  });
  thead.append(headerRow);
  const tbody = document.createElement("tbody");
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    columns.forEach((column) => {
      const td = document.createElement("td");
      const value = row[column];
      const type = columnTypes.get(column);
      const temporalText = temporalCellText(value, type);
      td.textContent = temporalText ?? cellText(value);
      if (numericTypes.has(type)) td.classList.add("numeric-cell");
      if (temporalText !== null) td.classList.add("date-cell");
      if (value == null) td.classList.add("null-cell");
      tr.append(td);
    });
    tbody.append(tr);
  });
  table.append(thead, tbody);
  return table;
}

const numericTypes = new Set([20, 21, 23, 26, 700, 701, 1700]);

function showResult(result, elapsed, submittedSql) {
  const rows = result?.rows || [];
  const fields = result?.fields || [];
  const columns = rows.length ? Object.keys(rows[0]) : fields.map((field) => field.name);
  $("#rowCount").textContent = `${rows.length} dòng · ${elapsed} ms`;
  const message = document.createElement("div");
  message.className = "result-message success";
  message.textContent = rows.length ? "Truy vấn chạy thành công." : "Truy vấn chạy thành công, không có dòng kết quả.";
    const content = [message];
  const expected = expectedSamples.get(currentExercise.id);
  if (expected && fields.length) {
    const expectedColumns = expected.fields.map(field => field.name);
    const columnsMatch = JSON.stringify(columns) === JSON.stringify(expectedColumns);
    const rowKeys = (items) => items.map(row => JSON.stringify(expectedColumns.map(column => {
      const value = row[column];
      return value == null ? null : cellText(value);
    })));
    const actualKeys = rowKeys(rows);
    const expectedKeys = rowKeys(expected.rows);
    const ordered = currentExercise.ordered;
    if (!ordered) {
      actualKeys.sort();
      expectedKeys.sort();
    }
    const matches = columnsMatch && JSON.stringify(actualKeys) === JSON.stringify(expectedKeys);
    message.className = matches ? "result-message success" : "result-message error";
    message.textContent = matches
      ? "Kết quả khớp với dữ liệu mẫu."
      : "Kết quả chưa khớp với bảng tham khảo. Kiểm tra tên cột, số dòng và giá trị.";
    if (matches) {
      acceptedSql[currentExercise.id] = submittedSql;
      localStorage.setItem(STORAGE.accepted, JSON.stringify(acceptedSql));
    }
    if (matches && !done.has(currentExercise.id)) {
      drafts[currentExercise.id] = submittedSql;
      $("#sqlEditor").value = "";
      updateEditor();
      done.add(currentExercise.id);
      closeSuggestions();
      saveProgress();
      renderExerciseList();
    }
  }
  if (columns.length) {
    const table = buildPagedTable(rows, fields, columns);
    content.push(table);
  }
  $("#output").replaceChildren(...content);
}

async function runQuery() {
  const button = $("#runButton");
  if (button.disabled) return;
  const version = databaseVersion;
  const submittedSql = $("#sqlEditor").value;
  const sql = submittedSql.trim();
  if (!sql) {
    showError("Viết câu SQL trước rồi bấm chạy nhé.");
    return;
  }
  drafts[currentExercise.id] = submittedSql;
  saveProgress();
  button.disabled = true;
  button.textContent = "Đang chạy…";
  const started = performance.now();
  const execution = db.exec(sql);
  databaseWork = execution.catch(() => {});
  try {
    const results = await execution;
    const result = [...results].reverse().find((item) => item?.rows?.length || item?.fields?.length) || results.at(-1) || { rows: [] };
    if (databaseVersion === version) showResult(result, Math.round(performance.now() - started), submittedSql);
  } catch (error) {
    if (databaseVersion === version) showError(error?.message || String(error));
  } finally {
    if (databaseVersion === version) {
      button.disabled = false;
      button.textContent = "▶ Chạy truy vấn";
    }
  }
}

function showError(message) {
  $("#rowCount").textContent = "";
  const error = document.createElement("div");
  error.className = "result-message error";
  error.textContent = `Lỗi SQL: ${message}`;
  $("#output").replaceChildren(error);
}

function loadExerciseDatabase(exercise) {
  const version = ++databaseVersion;
  const runButton = $("#runButton");
  runButton.disabled = true;
  runButton.textContent = "Đang nạp dữ liệu…";
  inputSamples.clear();
  expectedSamples.clear();
  renderExamples();

  databaseWork = databaseWork.then(async () => {
    if (version !== databaseVersion) return;
    try {
      const { PGlite } = await import(PGLITE_CDN);
      if (db) await db.close();
      db = new PGlite();
      await db.exec(exercise.seed);
      const samples = new Map();
      for (const { name } of exercise.tables) {
        samples.set(name, await db.query("SELECT * FROM " + name + " ORDER BY 1"));
      }
      let expected;
      if (exercise.changesData) {
        await db.exec("BEGIN");
        try {
          expected = (await db.exec(exercise.query)).at(-1);
        } finally {
          await db.exec("ROLLBACK");
        }
      } else {
        expected = await db.query(exercise.query);
      }
      if (version !== databaseVersion) return;
      for (const [name, sample] of samples) inputSamples.set(name, sample);
      if (expected) expectedSamples.set(exercise.id, expected);
      renderExamples();
      runButton.disabled = false;
    } catch (error) {
      if (version !== databaseVersion) return;
      showError(error?.message || String(error));
    } finally {
      if (version === databaseVersion) {
        runButton.textContent = "▶ Chạy truy vấn";
        $("#loading")?.remove();
      }
    }
  });
}

function indentOnEnter(editor) {
  const { value, selectionStart, selectionEnd } = editor;
  const beforeCursor = value.slice(0, selectionStart);
  const lineStart = beforeCursor.lastIndexOf("\n") + 1;
  const line = beforeCursor.slice(lineStart);
  let indent = line.match(/^[ \t]*/)[0];
  if (/\bCASE\s*$/i.test(line) && !insideSqlLiteral(editor)) {
    const caseToken = [...beforeCursor.matchAll(sqlTokens)].at(-1);
    if (caseToken?.groups.word?.toUpperCase() === "CASE") {
      indent += " ".repeat(caseToken.index - lineStart - indent.length + 2);
    }
  }
  editor.setRangeText("\n" + indent, selectionStart, selectionEnd, "end");
  editor.dispatchEvent(new Event("input", { bubbles: true }));
}

function wireEvents() {
  $("#viewAnswer").addEventListener("click", () => {
    const answer = acceptedSql[currentExercise.id];
    $("#answerTitle").textContent = answer ? "Câu SQL đã lưu" : "Đáp án tham khảo";
    $("#answerSql").textContent = answer || currentExercise.query;
    $("#answerDialog").showModal();
  });
  $("#viewAllData").addEventListener("click", showAllData);
  const allDataDialog = $("#allDataDialog");
  allDataDialog.addEventListener("click", (event) => {
    if (event.target !== allDataDialog) return;
    const { left, right, top, bottom } = allDataDialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) {
      allDataDialog.close();
    }
  });
  const topicSelect = $("#topicSelect");
  renderTopics();
  topicSelect.addEventListener("change", () => {
    selectedTopic = topicSelect.value;
    renderExerciseList();
  });
  $("#difficultyOrder").addEventListener("change", () => {
    renderTopics();
    renderExerciseList();
  });
  $("#sqlEditor").addEventListener("input", (event) => {
    drafts[currentExercise.id] = event.currentTarget.value;
    const editor = event.currentTarget;
    const typedQualifier = event.data === "." &&
      /\b[a-z_][\w$]*\s*\.$/i.test(editor.value.slice(0, editor.selectionStart));
    if (!event.isComposing && (suggestions.length || typedQualifier)) updateSuggestions(editor);
    updateEditor();
    clearTimeout(draftSaveTimer);
    draftSaveTimer = setTimeout(saveDrafts, 250);
  });
  $("#sqlEditor").addEventListener("beforeinput", pairSqlCharacters);
  $("#sqlEditor").addEventListener("blur", () => {
    closeSuggestions();
    flushDrafts();
  });
  window.addEventListener("pagehide", flushDrafts);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushDrafts();
  });
  $("#sqlEditor").addEventListener("click", closeSuggestions);
  $("#sqlEditor").addEventListener("scroll", (event) => {
    syncEditorScroll();
    positionSuggestions(event.currentTarget);
  });
  window.addEventListener("resize", closeSuggestions);
  window.addEventListener("scroll", closeSuggestions);
  $("#sqlEditor").addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.ctrlKey && !event.altKey && (event.code === "Space" || event.key === " ")) {
      event.preventDefault();
      if (suggestions.length) closeSuggestions();
      else updateSuggestions(event.currentTarget);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      closeSuggestions();
      runQuery();
      return;
    }
    if (suggestions.length) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSuggestions();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        selectSuggestion((selectedSuggestion + step + suggestions.length) % suggestions.length);
        return;
      }
      if (!event.shiftKey && (event.key === "Tab" || event.key === "Enter")) {
        event.preventDefault();
        acceptSuggestion(event.currentTarget, selectedSuggestion);
        return;
      }
    }
    if (event.key === "Enter" && !event.altKey) {
      event.preventDefault();
      closeSuggestions();
      indentOnEnter(event.currentTarget);
      return;
    }
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) closeSuggestions();
    if (event.key === "Tab" && !event.shiftKey) {
      event.preventDefault();
      const editor = event.currentTarget;
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.setRangeText("  ", start, end, "end");
      editor.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  $("#runButton").addEventListener("click", runQuery);

}

function main() {
  renderFilters();
  renderExerciseList();
  wireEvents();
  selectExercise(currentExercise, true);
}

main();
