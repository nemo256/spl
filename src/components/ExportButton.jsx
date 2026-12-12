import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react'
import { Menu, MenuItem } from './ui'
import { exportTable } from '../lib/export'
import { useToast } from '../store/AppContext'

export default function ExportButton({
  filename, sheetName, columns, rows, module, onExported, label = 'Exporter',
}) {
  const toast = useToast()
  const empty = !rows?.length

  if (empty) {
    return (
      <button type="button" className="btn-outline" disabled title={label}>
        <Download size={15} />{label}
      </button>
    )
  }

  const run = async (format, close) => {
    close()
    const count = await exportTable(format, { filename, sheetName, columns, rows })
    toast(format === 'pdf' ? 'PDF prêt à imprimer' : `${count} ligne(s) exportée(s)`, 'info')
    onExported?.(module, format, count)
  }

  return (
    <Menu
      width="w-52"
      label={label}
      trigger={<span className="btn-outline"><Download size={15} />{label}</span>}
    >
      {(close) => (
        <>
          <MenuItem icon={FileSpreadsheet} onClick={() => run('xlsx', close)}>Excel</MenuItem>
          <MenuItem icon={Printer} onClick={() => run('pdf', close)}>PDF</MenuItem>
          <MenuItem icon={FileText} onClick={() => run('csv', close)}>CSV</MenuItem>
        </>
      )}
    </Menu>
  )
}
