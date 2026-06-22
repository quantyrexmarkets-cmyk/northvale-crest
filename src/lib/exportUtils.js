// Lightweight CSV + PDF export helpers (no extra deps)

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

// Print-friendly HTML window → user can Save as PDF from browser
export function exportToPDF({ title, subtitle, summary, rows, symbol, currency, accountId, holderName }) {
  const fmt = (n) => `${symbol}${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  const html = `
<!DOCTYPE html>
<html><head><title>${title}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #0a1226; padding: 40px; max-width: 800px; margin: 0 auto; }
  .header { border-bottom: 2px solid #c9a227; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
  .brand { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
  .brand span { color: #c9a227; }
  .brand-sub { font-size: 9px; letter-spacing: 0.25em; text-transform: uppercase; color: #666; margin-top: 4px; }
  .meta { text-align: right; font-size: 11px; color: #555; line-height: 1.6; }
  .title { font-size: 28px; font-weight: 600; margin: 0 0 4px 0; }
  .subtitle { color: #666; font-size: 13px; margin: 0 0 30px 0; }
  .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; padding: 20px; background: #faf8f3; border-left: 3px solid #c9a227; }
  .summary div { font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #666; }
  .summary b { display: block; font-size: 18px; color: #0a1226; margin-top: 6px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { text-align: left; padding: 10px 8px; border-bottom: 2px solid #0a1226; text-transform: uppercase; letter-spacing: 0.1em; font-size: 9px; color: #666; }
  td { padding: 10px 8px; border-bottom: 1px solid #eee; vertical-align: top; }
  .right { text-align: right; font-variant-numeric: tabular-nums; }
  .credit { color: #047857; font-weight: 600; }
  .debit { color: #b91c1c; font-weight: 600; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 10px; color: #888; text-align: center; }
  @media print { body { padding: 20px; } }
</style></head>
<body>
  <div class="header">
    <div>
      <div class="brand">CrownBridge<span>Pro</span></div>
      <div class="brand-sub">Private Banking</div>
    </div>
    <div class="meta">
      <div><b>${holderName || ""}</b></div>
      <div>${accountId || ""}</div>
      <div>${currency || ""} Account</div>
      <div>Generated ${new Date().toLocaleString()}</div>
    </div>
  </div>

  <h1 class="title">${title}</h1>
  <p class="subtitle">${subtitle || ""}</p>

  <div class="summary">
    <div>Income<b class="credit">+${fmt(summary.income)}</b></div>
    <div>Expenses<b class="debit">-${fmt(summary.expense)}</b></div>
    <div>Net<b>${summary.net >= 0 ? "+" : ""}${fmt(summary.net)}</b></div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Description</th>
        <th>Type</th>
        <th class="right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rows.map((r) => `
        <tr>
          <td>${new Date(r.createdAt).toLocaleDateString()}</td>
          <td>${r.merchant || ""}<div style="color:#888;font-size:10px;margin-top:2px;">${r.note || ""}</div></td>
          <td style="text-transform:capitalize;">${r.category || r.type}</td>
          <td class="right ${r.type === "credit" ? "credit" : "debit"}">${r.type === "credit" ? "+" : "-"}${fmt(r.amount)}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <div class="footer">
    CrownBridgePro Private Banking · This statement is generated electronically and is valid without signature.
  </div>

  <script>setTimeout(() => window.print(), 300);</script>
</body></html>
  `;

  const w = window.open("", "_blank");
  if (w) {
    w.document.write(html);
    w.document.close();
  } else {
    alert("Please allow popups to download PDF");
  }
}
