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
export function exportToPDF({
  title = "Account Statement",
  subtitle = "",
  summary = { income: 0, expense: 0, net: 0 },
  rows = [],
  symbol = "$",
  currency = "USD",
  accountId = "",
  holderName = "",
  filename,
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 40;

  const fmt = (n) =>
    Number(n || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const cur = currency || "";


  /* ── HEADER BAND ── */
  // Brand
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(10, 18, 38); // navy
  doc.text("CrownBridge", marginX, 50);
  doc.setTextColor(201, 162, 39); // gold
  const cbWidth = doc.getTextWidth("CrownBridge");
  doc.text("Pro", marginX + cbWidth, 50);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100);
  doc.text("PRIVATE BANKING", marginX, 64);

  // Meta (right side)
  doc.setFontSize(9);
  doc.setTextColor(60);
  const metaRight = pageW - marginX;
  let y = 38;
  if (holderName) { doc.setFont("helvetica", "bold"); doc.text(holderName, metaRight, y, { align: "right" }); y += 12; }
  doc.setFont("helvetica", "normal");
  if (accountId) { doc.text(accountId, metaRight, y, { align: "right" }); y += 11; }
  doc.text(`${currency} Account`, metaRight, y, { align: "right" }); y += 11;
  doc.text(`Generated ${new Date().toLocaleString()}`, metaRight, y, { align: "right" });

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
  // Background
  doc.setFillColor(250, 248, 243); // cream
  doc.rect(marginX, sy, pageW - marginX * 2, 65, "F");
  // Gold left border
  doc.setFillColor(201, 162, 39);
  doc.rect(marginX, sy, 3, 65, "F");

  const col1 = marginX + 20;
  const col2 = marginX + (pageW - marginX * 2) / 3 + 20;
  const col3 = marginX + ((pageW - marginX * 2) / 3) * 2 + 20;
  const colY = sy + 22;

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.setFont("helvetica", "bold");
  doc.text("INCOME", col1, colY);
  doc.text("EXPENSES", col2, colY);
  doc.text("NET", col3, colY);

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(4, 120, 87); // emerald
  doc.text(`+${fmt(summary.income)} ${cur}`, col1, colY + 22);
  doc.setTextColor(185, 28, 28); // red
  doc.text(`-${fmt(summary.expense)} ${cur}`, col2, colY + 22);
  doc.setTextColor(10, 18, 38);
  doc.text(`${summary.net >= 0 ? "+" : "-"}${fmt(Math.abs(summary.net))} ${cur}`, col3, colY + 22);

  /* ── TRANSACTIONS TABLE ── */
  const tableBody = rows.map((r) => [
    new Date(r.createdAt).toLocaleDateString("en-GB"),
    (r.merchant || "Transaction") + (r.note && r.note !== r.merchant ? `\n${r.note}` : ""),
    (r.category || r.type || "").toString(),
    `${r.type === "credit" ? "+" : "-"}${fmt(r.amount)} ${r.currency || cur}`,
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
      fillColor: [10, 18, 38], // navy
      textColor: [250, 248, 243], // cream
      fontSize: 8,
      fontStyle: "bold",
      cellPadding: 9,
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 70, halign: "left" },
      3: { cellWidth: 90, halign: "right", fontStyle: "bold" },
    },
    alternateRowStyles: { fillColor: [252, 251, 247] },
    didParseCell: (data) => {
      // Color amounts (column 3)
      if (data.section === "body" && data.column.index === 3) {
        const txt = data.cell.text[0] || "";
        if (txt.startsWith("+")) data.cell.styles.textColor = [4, 120, 87];
        else if (txt.startsWith("-")) data.cell.styles.textColor = [185, 28, 28];
      }
      // Capitalize type column
      if (data.section === "body" && data.column.index === 2) {
        const txt = data.cell.text[0] || "";
        data.cell.text[0] = txt.charAt(0).toUpperCase() + txt.slice(1);
      }
    },
    didDrawPage: () => {
      // Footer on each page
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
      const pageInfo = `Page ${doc.internal.getNumberOfPages()}`;
      doc.text(pageInfo, pageW - marginX, pageH - 25, { align: "right" });
    },
  });

  const safeName = (filename || `crownbridge-statement-${new Date().toISOString().slice(0, 10)}.pdf`)
    .replace(/[^a-z0-9.\-_]/gi, "-");
  doc.save(safeName);
}
