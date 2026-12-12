const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const stamp = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const baseName = (name = 'export') =>
  String(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'export'

export function download(filename, content, mime = 'application/octet-stream') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function toCsv(columns, rows) {
  const cell = (v) => {
    const text = String(v ?? '')
    return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return `\uFEFF${[columns.map((c) => c.label), ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}`
}

function printTable(columns, rows) {
  const head = columns.map((c) => `<th>${esc(c.label)}</th>`).join('')
  const body = rows
    .map((r) => `<tr>${r.map((v) => `<td>${esc(v ?? '')}</td>`).join('')}</tr>`)
    .join('')
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Export</title><style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; color: #111114; }
    body { font: 10px/1.4 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    table { width: 100%; border-collapse: collapse; }
    thead th { background: #f0f0f3; color: #111114; text-align: left; font-size: 8.5px; letter-spacing: .05em; text-transform: uppercase; padding: 6px 7px; border-bottom: 1.5px solid #111114; }
    tbody td { padding: 5px 7px; border-bottom: 1px solid #e3e3e8; vertical-align: top; word-wrap: break-word; }
    tbody tr:nth-child(even) td { background: #fafafb; }
    tr { break-inside: avoid; }
  </style></head><body><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`

  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(iframe)
  const w = iframe.contentWindow
  w.document.open()
  w.document.write(html)
  w.document.close()
  const run = () => {
    try {
      w.focus()
      w.print()
    } catch {
      // The browser may block printing in embedded contexts.
    }
    setTimeout(() => iframe.remove(), 60000)
  }
  if (w.document.readyState === 'complete') setTimeout(run, 120)
  else w.onload = () => setTimeout(run, 120)
}

export async function exportTable(format, { filename, sheetName = filename, columns, rows }) {
  const base = `${baseName(filename)}-${stamp()}`

  if (format === 'csv') {
    download(`${base}.csv`, toCsv(columns, rows), 'text/csv;charset=utf-8')
    return rows.length
  }

  if (format === 'xlsx') {
    const { buildXlsx } = await import('./xlsx')
    const blob = buildXlsx({
      sheetName,
      columns: columns.map((c) => ({ label: c.label, width: c.width, align: c.align })),
      rows,
    })
    download(`${base}.xlsx`, blob)
    return rows.length
  }

  if (format === 'pdf') {
    printTable(columns, rows)
    return rows.length
  }

  return 0
}
