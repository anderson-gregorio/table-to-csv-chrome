(() => {
  // Segundo clique no ícone cancela o modo de seleção.
  if (window.__tableToCsv) {
    window.__tableToCsv.stop();
    return;
  }

  const HIGHLIGHT = "2px solid #e11d48";
  let hovered = null;
  let prevOutline = "";

  const findTable = (el) =>
    el && el.closest ? el.closest("table, [role='table'], [role='grid']") : null;

  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  function setHover(table) {
    if (hovered === table) return;
    if (hovered) hovered.style.outline = prevOutline;
    hovered = table;
    if (table) {
      prevOutline = table.style.outline;
      table.style.outline = HIGHLIGHT;
    }
  }

  // Converte <table> em matriz de strings, tratando colspan/rowspan.
  function htmlTableToRows(table) {
    const rows = [];
    const trs = Array.from(table.rows).filter((tr) => tr.closest("table") === table);
    trs.forEach((tr, r) => {
      rows[r] = rows[r] || [];
      let c = 0;
      Array.from(tr.cells).forEach((cell) => {
        while (rows[r][c] !== undefined) c++;
        const text = clean(cell.innerText ?? cell.textContent);
        const cs = Math.max(1, cell.colSpan || 1);
        const rs = Math.max(1, cell.rowSpan || 1);
        for (let i = 0; i < rs; i++) {
          rows[r + i] = rows[r + i] || [];
          for (let j = 0; j < cs; j++) {
            rows[r + i][c + j] = i === 0 && j === 0 ? text : "";
          }
        }
        c += cs;
      });
    });
    return rows.map((row) => Array.from(row, (v) => v ?? ""));
  }

  // Tabelas feitas com div + role ARIA.
  function ariaTableToRows(root) {
    return Array.from(root.querySelectorAll("[role='row']"))
      .filter((row) => row.closest("[role='table'], [role='grid']") === root)
      .map((row) =>
        Array.from(
          row.querySelectorAll("[role='cell'], [role='gridcell'], [role='columnheader'], [role='rowheader']")
        ).map((c) => clean(c.innerText ?? c.textContent))
      );
  }

  const escapeCsv = (v) => (/[",\r\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

  function toCsv(rows) {
    const width = Math.max(0, ...rows.map((r) => r.length));
    return rows
      .map((r) => Array.from({ length: width }, (_, i) => escapeCsv(r[i] ?? "")).join(","))
      .join("\r\n");
  }

  function download(csv) {
    // BOM para o Excel reconhecer UTF-8.
    const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tabela-${new Date().toISOString().replace(/[:.]/g, "-")}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function toast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText =
      "position:fixed;top:16px;right:16px;z-index:2147483647;background:#111;color:#fff;" +
      "padding:10px 14px;border-radius:6px;font:14px sans-serif;box-shadow:0 2px 8px #0006";
    document.documentElement.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  const onMove = (e) => setHover(findTable(e.target));

  function onClick(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    const table = findTable(e.target);
    if (!table) {
      toast("Nenhuma tabela encontrada nesse elemento.");
      return;
    }
    const rows = table.tagName === "TABLE" ? htmlTableToRows(table) : ariaTableToRows(table);
    stop();
    if (!rows.length) {
      toast("Tabela vazia.");
      return;
    }
    download(toCsv(rows));
    toast(`CSV gerado: ${rows.length} linhas.`);
  }

  function onKey(e) {
    if (e.key === "Escape") stop();
  }

  function stop() {
    setHover(null);
    document.removeEventListener("mousemove", onMove, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("keydown", onKey, true);
    document.documentElement.style.cursor = "";
    window.__tableToCsv = null;
  }

  document.addEventListener("mousemove", onMove, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("keydown", onKey, true);
  document.documentElement.style.cursor = "crosshair";
  window.__tableToCsv = { stop };
  toast("Clique em uma linha ou célula da tabela. Esc cancela.");
})();
