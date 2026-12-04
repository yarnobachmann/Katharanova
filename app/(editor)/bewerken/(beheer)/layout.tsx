import { Sidebar } from '@/components/manage/Sidebar'

import '@/components/editor/editor.css'
import './dashboard.css'

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="kn-shell">
      <Sidebar />
      <main className="kn-dash">{children}</main>
    </div>
  )
}
