// CSV + real PDF export utilities
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* ─────────── CSV ─────────── */
export function downloadCSV(rows, filename = "statement.csv") {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    if (v === null || v === undefined) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

/* ─────────── PDF (real downloadable file) ─────────── */
// Build the jsPDF doc (returns it — use .save() to download or .output() for preview)
export function buildPDF({
  title = "Account Statement",
  subtitle = "",
  summary = { income: 0, expense: 0, net: 0 },
  rows = [],
  currency = "USD",
  accountId = "",
  holderName = "",
  filename,
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 40;
  const cur = currency || "";

  // Plain number formatter — no symbols (Helvetica doesn't support ₹/€ properly)
  const fmt = (n) =>
    Number(n || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  /* ── HEADER BAND ── */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(10, 18, 38);
  doc.text("CrownBridge", marginX, 50);
  doc.setTextColor(201, 162, 39);
  const cbWidth = doc.getTextWidth("CrownBridge");
  doc.text("Pro", marginX + cbWidth, 50);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100);
  doc.text("PRIVATE BANKING", marginX, 64);

  // Meta (right)
  doc.setFontSize(9);
  doc.setTextColor(60);
  const metaRight = pageW - marginX;
  let y = 38;
  if (holderName) {
    doc.setFont("helvetica", "bold");
    doc.text(holderName, metaRight, y, { align: "right" });
    y += 12;
  }
  doc.setFont("helvetica", "normal");
  if (accountId) {
    doc.text(accountId, metaRight, y, { align: "right" });
    y += 11;
  }
  doc.text(cur + " Account", metaRight, y, { align: "right" });
  y += 11;
  doc.text("Generated " + new Date().toLocaleString(), metaRight, y, { align: "right" });

  // Gold divider
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(1.5);
  doc.line(marginX, 80, pageW - marginX, 80);

  /* ── TITLE ── */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(10, 18, 38);
  doc.text(title, marginX, 115);

  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(subtitle, marginX, 132);
  }

  /* ── SUMMARY STRIP ── */
  const sy = 155;
  doc.setFillColor(250, 248, 243);
  doc.rect(marginX, sy, pageW - marginX * 2, 65, "F");
  doc.setFillColor(201, 162, 39);
  doc.rect(marginX, sy, 3, 65, "F");

  const colWidth = (pageW - marginX * 2) / 3;
  const col1 = marginX + 20;
  const col2 = marginX + colWidth + 20;
  const col3 = marginX + colWidth * 2 + 20;
  const labelY = sy + 22;
  const valY = sy + 46;

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.setFont("helvetica", "bold");
  doc.text("INCOME", col1, labelY);
  doc.text("EXPENSES", col2, labelY);
  doc.text("NET", col3, labelY);

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(4, 120, 87);
  doc.text("+" + fmt(summary.income) + " " + cur, col1, valY);
  doc.setTextColor(185, 28, 28);
  doc.text("-" + fmt(summary.expense) + " " + cur, col2, valY);
  doc.setTextColor(10, 18, 38);
  const netSign = summary.net >= 0 ? "+" : "-";
  doc.text(netSign + fmt(Math.abs(summary.net)) + " " + cur, col3, valY);

  /* ── TRANSACTIONS TABLE ── */
  const tableBody = rows.map((r) => [
    new Date(r.createdAt).toLocaleDateString("en-GB"),
    (r.merchant || "Transaction") +
      (r.note && r.note !== r.merchant ? "\n" + r.note : ""),
    r.category || r.type || "",
    (r.type === "credit" ? "+" : "-") + fmt(r.amount) + " " + (r.currency || cur),
  ]);

  autoTable(doc, {
    head: [["Date", "Description", "Type", "Amount"]],
    body: tableBody,
    startY: 240,
    margin: { left: marginX, right: marginX },
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 8,
      textColor: [10, 18, 38],
      lineColor: [230, 230, 230],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [10, 18, 38],
      textColor: [250, 248, 243],
      fontSize: 8,
      fontStyle: "bold",
      cellPadding: 9,
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 70, halign: "left" },
      3: { cellWidth: 110, halign: "right", fontStyle: "bold" },
    },
    alternateRowStyles: { fillColor: [252, 251, 247] },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 3) {
        const txt = (data.cell.text[0] || "").trim();
        if (txt.startsWith("+")) data.cell.styles.textColor = [4, 120, 87];
        else if (txt.startsWith("-")) data.cell.styles.textColor = [185, 28, 28];
      }
      if (data.section === "body" && data.column.index === 2) {
        const txt = data.cell.text[0] || "";
        data.cell.text[0] = txt.charAt(0).toUpperCase() + txt.slice(1);
      }
    },
    didDrawPage: () => {
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.setFont("helvetica", "normal");
      doc.text(
        "CrownBridgePro Private Banking · This statement is generated electronically and is valid without signature.",
        pageW / 2,
        pageH - 25,
        { align: "center" }
      );
      const pageInfo = "Page " + doc.internal.getNumberOfPages();
      doc.text(pageInfo, pageW - marginX, pageH - 25, { align: "right" });
    },
  });

  const safeName = (
    filename || "crownbridge-statement-" + new Date().toISOString().slice(0, 10) + ".pdf"
  ).replace(/[^a-z0-9.\-_]/gi, "-");

  return { doc, filename: safeName };
}

// Direct download
export function exportToPDF(opts) {
  const { doc, filename } = buildPDF(opts);
  doc.save(filename);
}

// Generate blob URL for preview iframe
export function previewPDF(opts) {
  const { doc, filename } = buildPDF(opts);
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  return { url, filename, doc };
}

/* ─────────── IMAGE (PNG) Export ─────────── */
import { toPng } from "html-to-image";

export async function buildImageDataURL({
  title = "Account Statement",
  subtitle = "",
  summary = { income: 0, expense: 0, net: 0 },
  rows = [],
  currency = "USD",
  accountId = "",
  holderName = "",
  maxRows = 25,
}) {
  const fmt = (n) =>
    Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Build hidden HTML
  const container = document.createElement("div");
  container.style.cssText = `
    position: fixed; left: 0; top: 0;
    z-index: -9999; opacity: 0; pointer-events: none;
    width: 800px; padding: 40px; background: #faf8f3;
    font-family: 'Helvetica Neue', Arial, sans-serif;
    color: #0a1226;
  `;

  container.innerHTML = `
    <div style="border-bottom: 2px solid #c9a227; padding-bottom: 18px; margin-bottom: 28px; display:flex; justify-content:space-between; align-items:flex-end;">
      <div>
        <div style="font-size:22px;font-weight:700;letter-spacing:-0.02em;">
          CrownBridge<span style="color:#c9a227;">Pro</span>
        </div>
        <div style="font-size:8px;letter-spacing:0.25em;text-transform:uppercase;color:#666;margin-top:4px;">
          Private Banking
        </div>
      </div>
      <div style="text-align:right;font-size:10px;color:#555;line-height:1.6;">
        ${holderName ? `<div style="font-weight:700;color:#0a1226;">${holderName}</div>` : ""}
        ${accountId ? `<div>${accountId}</div>` : ""}
        <div>${currency} Account</div>
        <div>${new Date().toLocaleString()}</div>
      </div>
    </div>

    <h1 style="font-size:26px;font-weight:600;margin:0 0 6px 0;">${title}</h1>
    ${subtitle ? `<p style="color:#666;font-size:12px;margin:0 0 24px 0;">${subtitle}</p>` : ""}

    <div style="background:#fff;border-left:3px solid #c9a227;padding:18px 22px;margin-bottom:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;">
      <div>
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.2em;color:#777;font-weight:700;">Income</div>
        <div style="font-size:16px;font-weight:700;color:#047857;margin-top:6px;">+${fmt(summary.income)} ${currency}</div>
      </div>
      <div>
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.2em;color:#777;font-weight:700;">Expenses</div>
        <div style="font-size:16px;font-weight:700;color:#b91c1c;margin-top:6px;">-${fmt(summary.expense)} ${currency}</div>
      </div>
      <div>
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.2em;color:#777;font-weight:700;">Net</div>
        <div style="font-size:16px;font-weight:700;color:#0a1226;margin-top:6px;">${summary.net >= 0 ? "+" : "-"}${fmt(Math.abs(summary.net))} ${currency}</div>
      </div>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:11px;">
      <thead>
        <tr style="background:#0a1226;color:#faf8f3;">
          <th style="text-align:left;padding:10px 12px;text-transform:uppercase;letter-spacing:0.1em;font-size:9px;">Date</th>
          <th style="text-align:left;padding:10px 12px;text-transform:uppercase;letter-spacing:0.1em;font-size:9px;">Description</th>
          <th style="text-align:left;padding:10px 12px;text-transform:uppercase;letter-spacing:0.1em;font-size:9px;">Type</th>
          <th style="text-align:right;padding:10px 12px;text-transform:uppercase;letter-spacing:0.1em;font-size:9px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rows.slice(0, maxRows).map((r, i) => `
          <tr style="background:${i % 2 ? "#fcfbf7" : "#fff"};border-bottom:1px solid #eee;">
            <td style="padding:9px 12px;vertical-align:top;">${new Date(r.createdAt).toLocaleDateString("en-GB")}</td>
            <td style="padding:9px 12px;vertical-align:top;">
              <div style="font-weight:600;">${(r.merchant || "Transaction").replace(/</g, "&lt;")}</div>
              ${r.note && r.note !== r.merchant ? `<div style="color:#888;font-size:10px;margin-top:2px;">${r.note.replace(/</g, "&lt;")}</div>` : ""}
            </td>
            <td style="padding:9px 12px;text-transform:capitalize;vertical-align:top;">${r.category || r.type || ""}</td>
            <td style="padding:9px 12px;text-align:right;font-weight:700;vertical-align:top;color:${r.type === "credit" ? "#047857" : "#b91c1c"};font-variant-numeric:tabular-nums;">
              ${r.type === "credit" ? "+" : "-"}${fmt(r.amount)} ${r.currency || currency}
            </td>
          </tr>
        `).join("")}
        ${rows.length > maxRows ? `
          <tr><td colspan="4" style="padding:14px;text-align:center;color:#999;font-size:10px;font-style:italic;">
            + ${rows.length - maxRows} more transactions (download PDF for full statement)
          </td></tr>
        ` : ""}
      </tbody>
    </table>

    <div style="margin-top:28px;padding-top:16px;border-top:1px solid #eee;font-size:9px;color:#999;text-align:center;">
      CrownBridgePro Private Banking · Generated electronically · Valid without signature
    </div>
  `;

  document.body.appendChild(container);

  try {
    // Wait two animation frames so browser paints the element fully
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    // Tiny extra delay for font loading
    await new Promise((r) => setTimeout(r, 100));

    const dataUrl = await toPng(container, {
      pixelRatio: 2,
      backgroundColor: "#faf8f3",
      cacheBust: true,
      skipFonts: false,
    });
    return dataUrl;
  } finally {
    document.body.removeChild(container);
  }
}

export function downloadImageFromDataURL(dataUrl, filename = "statement.png") {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename.replace(/[^a-z0-9.\-_]/gi, "-");
  link.click();
}
