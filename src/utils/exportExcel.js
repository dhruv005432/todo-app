// Pure JavaScript .xlsx (OpenXML) & .csv exporter — zero external dependencies.
// Generates genuine multi-sheet Microsoft Excel (.xlsx) workbooks with styled headers,
// auto-sized columns, numeric cells, and UTF-8 text support (including Gujarati).

const TEXT_ENCODER = new TextEncoder();

// Precomputed CRC-32 table for ZIP archive entries
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let j = 0; j < 8; j += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colIndexToLetter(index) {
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

// Style indices matching xl/styles.xml below
// 0 = normal text, 1 = header (indigo bg, bold white), 2 = bold total row, 3 = centered number
function buildWorksheetXml({ columns, rows }) {
  const colXml = columns
    .map(
      (col, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${col.width || 18}" customWidth="1"/>`
    )
    .join("");

  const headerCells = columns
    .map((col, idx) => {
      const ref = `${colIndexToLetter(idx)}1`;
      return `<c r="${ref}" s="1" t="inlineStr"><is><t>${escapeXml(col.header)}</t></is></c>`;
    })
    .join("");

  const bodyRowsXml = rows
    .map((row, rIdx) => {
      const excelRow = rIdx + 2;
      const isTotal = Boolean(row.__isTotal);
      const cells = columns
        .map((col, cIdx) => {
          const ref = `${colIndexToLetter(cIdx)}${excelRow}`;
          const raw = row[col.key];
          if (typeof raw === "number" && Number.isFinite(raw)) {
            const style = isTotal ? 2 : col.align === "center" ? 3 : 0;
            return `<c r="${ref}" s="${style}"><v>${raw}</v></c>`;
          }
          const style = isTotal ? 2 : 0;
          return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(raw ?? "")}</t></is></c>`;
        })
        .join("");
      return `<row r="${excelRow}" ht="20" customHeight="1">${cells}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <cols>${colXml}</cols>
  <sheetData>
    <row r="1" ht="24" customHeight="1">${headerCells}</row>
    ${bodyRowsXml}
  </sheetData>
</worksheet>`;
}

function buildStylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="3">
    <font><sz val="11"/><name val="Calibri"/><color rgb="FF1E293B"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FF0F172A"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF4338CA"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEEF2FF"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="4">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;
}

// Minimal uncompressed ZIP writer (method 0 = STORE)
function createZip(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = TEXT_ENCODER.encode(file.name);
    const dataBytes = TEXT_ENCODER.encode(file.content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // compression = STORE
    lv.setUint16(10, 0, true); // mod time
    lv.setUint16(12, 0x5d80, true); // mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true); // version made by
    cv.setUint16(6, 20, true); // version needed
    cv.setUint16(8, 0x0800, true); // UTF-8
    cv.setUint16(10, 0, true); // STORE
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5d80, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const p of centralParts) centralSize += p.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + endRecord.length;
  const result = new Uint8Array(totalSize);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, endRecord]) {
    result.set(part, pos);
    pos += part.length;
  }
  return result;
}

export function buildWorkbookBytes(sheets) {
  const safeSheets = sheets.map((sheet, idx) => ({
    ...sheet,
    id: idx + 1,
    safeName: escapeXml(String(sheet.name || `Sheet${idx + 1}`).slice(0, 31)),
  }));

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${safeSheets
    .map(
      (s) =>
        `<Override PartName="/xl/worksheets/sheet${s.id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("")}
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${safeSheets
      .map((s) => `<sheet name="${s.safeName}" sheetId="${s.id}" r:id="rId${s.id}"/>`)
      .join("")}
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${safeSheets
    .map(
      (s) =>
        `<Relationship Id="rId${s.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${s.id}.xml"/>`
    )
    .join("")}
  <Relationship Id="rId${safeSheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const files = [
    { name: "[Content_Types].xml", content: contentTypes },
    { name: "_rels/.rels", content: rootRels },
    { name: "xl/workbook.xml", content: workbookXml },
    { name: "xl/_rels/workbook.xml.rels", content: workbookRels },
    { name: "xl/styles.xml", content: buildStylesXml() },
    ...safeSheets.map((s) => ({
      name: `xl/worksheets/sheet${s.id}.xml`,
      content: buildWorksheetXml(s),
    })),
  ];

  return createZip(files);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getDateStamp() {
  return new Date().toISOString().split("T")[0];
}

function summarizeUsers(users, tasks) {
  return users.map((user, index) => {
    const email = (user.email || "").toLowerCase();
    const userTasks = tasks.filter((t) => (t.ownerEmail || "").toLowerCase() === email);
    const pending = userTasks.filter((t) => (t.approvalStatus || "Pending") === "Pending").length;
    const approved = userTasks.filter((t) => t.approvalStatus === "Approved").length;
    const rejected = userTasks.filter((t) => t.approvalStatus === "Rejected").length;
    const completed = userTasks.filter((t) => t.status === "Completed").length;
    return {
      srNo: index + 1,
      fullName: user.fullName || "",
      email: user.email || "",
      joinedAt: user.joinedAt || "",
      totalTasks: userTasks.length,
      pending,
      approved,
      rejected,
      completed,
      lastActive: user.lastActive ? new Date(user.lastActive).toLocaleString() : "",
    };
  });
}

const USER_COLUMNS = [
  { key: "srNo", header: "Sr No", width: 8, align: "center" },
  { key: "fullName", header: "Full Name", width: 30 },
  { key: "email", header: "Email Address", width: 32 },
  { key: "joinedAt", header: "Joined Date", width: 14 },
  { key: "totalTasks", header: "Total Tasks", width: 13, align: "center" },
  { key: "pending", header: "Pending Approval", width: 18, align: "center" },
  { key: "approved", header: "Approved", width: 13, align: "center" },
  { key: "rejected", header: "Rejected", width: 13, align: "center" },
  { key: "completed", header: "Completed", width: 13, align: "center" },
  { key: "lastActive", header: "Last Active", width: 22 },
];

const TASK_COLUMNS = [
  { key: "srNo", header: "Sr No", width: 8, align: "center" },
  { key: "ownerName", header: "User Name", width: 26 },
  { key: "ownerEmail", header: "User Email", width: 30 },
  { key: "title", header: "Task Title", width: 32 },
  { key: "category", header: "Category", width: 14 },
  { key: "priority", header: "Priority", width: 12 },
  { key: "status", header: "Task Status", width: 14 },
  { key: "approvalStatus", header: "Approval Status", width: 16 },
  { key: "dueDate", header: "Due Date", width: 14 },
  { key: "adminNote", header: "Admin Note", width: 30 },
];

export function exportUsersExcel(users, tasks) {
  const userRows = summarizeUsers(users, tasks);
  const totalsRow = {
    __isTotal: true,
    srNo: "",
    fullName: `TOTAL (${userRows.length} Users)`,
    email: "",
    joinedAt: "",
    totalTasks: userRows.reduce((acc, r) => acc + r.totalTasks, 0),
    pending: userRows.reduce((acc, r) => acc + r.pending, 0),
    approved: userRows.reduce((acc, r) => acc + r.approved, 0),
    rejected: userRows.reduce((acc, r) => acc + r.rejected, 0),
    completed: userRows.reduce((acc, r) => acc + r.completed, 0),
    lastActive: "",
  };

  const taskRows = tasks.map((t, index) => ({
    srNo: index + 1,
    ownerName: t.ownerName || "",
    ownerEmail: t.ownerEmail || "",
    title: t.title || "",
    category: t.category || "",
    priority: t.priority || "",
    status: t.status || "",
    approvalStatus: t.approvalStatus || "Pending",
    dueDate: t.dueDate || "",
    adminNote: t.adminNote || "",
  }));

  const bytes = buildWorkbookBytes([
    { name: "Registered Users", columns: USER_COLUMNS, rows: [...userRows, totalsRow] },
    { name: "User Tasks", columns: TASK_COLUMNS, rows: taskRows },
  ]);

  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const filename = `TaskFlow_Users_Data_${getDateStamp()}.xlsx`;
  triggerDownload(blob, filename);
  return filename;
}

export function exportSingleUserExcel(user, tasks) {
  const email = (user.email || "").toLowerCase();
  const userTasks = tasks.filter((t) => (t.ownerEmail || "").toLowerCase() === email);
  const userRows = summarizeUsers([user], tasks);
  const taskRows = userTasks.map((t, index) => ({
    srNo: index + 1,
    ownerName: t.ownerName || user.fullName || "",
    ownerEmail: t.ownerEmail || user.email || "",
    title: t.title || "",
    category: t.category || "",
    priority: t.priority || "",
    status: t.status || "",
    approvalStatus: t.approvalStatus || "Pending",
    dueDate: t.dueDate || "",
    adminNote: t.adminNote || "",
  }));

  const safeSlug = (user.fullName || user.email || "user")
    .replace(/[^a-z0-9]+/gi, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 28);

  const bytes = buildWorkbookBytes([
    { name: "User Summary", columns: USER_COLUMNS, rows: userRows },
    { name: "User Tasks", columns: TASK_COLUMNS, rows: taskRows },
  ]);

  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const filename = `TaskFlow_${safeSlug}_${getDateStamp()}.xlsx`;
  triggerDownload(blob, filename);
  return filename;
}

export function exportUsersCsv(users, tasks) {
  const userRows = summarizeUsers(users, tasks);
  const headerLine = USER_COLUMNS.map((c) => csvCell(c.header)).join(",");
  const dataLines = userRows.map((row) => USER_COLUMNS.map((c) => csvCell(row[c.key])).join(","));
  // UTF-8 BOM ensures Excel opens Unicode/Gujarati text properly
  const csvContent = `\uFEFF${[headerLine, ...dataLines].join("\r\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const filename = `TaskFlow_Users_${getDateStamp()}.csv`;
  triggerDownload(blob, filename);
  return filename;
}

const FULL_TASK_COLUMNS = [
  { key: "srNo", header: "Sr No", width: 8, align: "center" },
  { key: "title", header: "Task Title", width: 30 },
  { key: "description", header: "Description", width: 42 },
  { key: "ownerName", header: "User Name", width: 24 },
  { key: "ownerEmail", header: "User Email", width: 28 },
  { key: "category", header: "Category", width: 14 },
  { key: "priority", header: "Priority", width: 12, align: "center" },
  { key: "status", header: "Task Status", width: 14, align: "center" },
  { key: "approvalStatus", header: "Approval Status", width: 16, align: "center" },
  { key: "startDate", header: "Start Date", width: 13, align: "center" },
  { key: "dueDate", header: "Due Date", width: 13, align: "center" },
  { key: "completedAt", header: "Completed Date", width: 20 },
  { key: "adminNote", header: "Admin Note", width: 34 },
  { key: "reviewedBy", header: "Reviewed By", width: 24 },
  { key: "reviewedAt", header: "Reviewed Date", width: 20 },
];

function formatFullTaskRows(tasks) {
  return tasks.map((t, index) => ({
    srNo: index + 1,
    title: t.title || "",
    description: t.description || "",
    ownerName: t.ownerName || "",
    ownerEmail: t.ownerEmail || "",
    category: t.category || "",
    priority: t.priority || "",
    status: t.status || "",
    approvalStatus: t.approvalStatus || "Pending",
    startDate: t.startDate || "",
    dueDate: t.dueDate || "",
    completedAt: t.completedAt ? new Date(t.completedAt).toLocaleString() : "",
    adminNote: t.adminNote || "",
    reviewedBy: t.reviewedBy || "",
    reviewedAt: t.reviewedAt ? new Date(t.reviewedAt).toLocaleString() : "",
  }));
}

function makeSafeSlug(value, fallback = "Tasks") {
  const cleaned = String(value || "")
    .replace(/[^a-z0-9]+/gi, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 28);
  return cleaned || fallback;
}

export function exportTasksExcel(tasks, label = "Tasks") {
  const rows = formatFullTaskRows(tasks);
  const summaryRows = [
    { metric: "Total Tasks", count: tasks.length },
    {
      metric: "Pending Approval",
      count: tasks.filter((t) => (t.approvalStatus || "Pending") === "Pending").length,
    },
    { metric: "Approved", count: tasks.filter((t) => t.approvalStatus === "Approved").length },
    { metric: "Rejected", count: tasks.filter((t) => t.approvalStatus === "Rejected").length },
    { metric: "Completed", count: tasks.filter((t) => t.status === "Completed").length },
    { metric: "In Progress", count: tasks.filter((t) => t.status === "In Progress").length },
    { metric: "Pending Status", count: tasks.filter((t) => t.status === "Pending").length },
  ];

  const summaryColumns = [
    { key: "metric", header: "Summary Metric", width: 24 },
    { key: "count", header: "Count", width: 12, align: "center" },
  ];

  const slug = makeSafeSlug(label, "Tasks");
  const bytes = buildWorkbookBytes([
    { name: label.slice(0, 31) || "Tasks", columns: FULL_TASK_COLUMNS, rows },
    { name: "Summary", columns: summaryColumns, rows: summaryRows },
  ]);

  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const filename = `TaskFlow_${slug}_${getDateStamp()}.xlsx`;
  triggerDownload(blob, filename);
  return filename;
}

export function exportSingleTaskExcel(task) {
  const rows = formatFullTaskRows([task]);
  const slug = makeSafeSlug(task.title, "Task");
  const bytes = buildWorkbookBytes([
    { name: "Task Details", columns: FULL_TASK_COLUMNS, rows },
  ]);

  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const filename = `TaskFlow_Task_${slug}_${getDateStamp()}.xlsx`;
  triggerDownload(blob, filename);
  return filename;
}

export function exportTasksCsv(tasks, label = "Tasks") {
  const rows = formatFullTaskRows(tasks);
  const headerLine = FULL_TASK_COLUMNS.map((c) => csvCell(c.header)).join(",");
  const dataLines = rows.map((row) => FULL_TASK_COLUMNS.map((c) => csvCell(row[c.key])).join(","));
  const csvContent = `\uFEFF${[headerLine, ...dataLines].join("\r\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const slug = makeSafeSlug(label, "Tasks");
  const filename = `TaskFlow_${slug}_${getDateStamp()}.csv`;
  triggerDownload(blob, filename);
  return filename;
}
