import '../globals.css'
import '@/components/pages/pages.css'
import '../(frontend)/site.css'

export const metadata = { title: 'Pagina bewerken | Kathara Nova', robots: { index: false, follow: false } }

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  )
}
