import type { Metadata } from 'next'
import '@fontsource/anton'
import '@fontsource-variable/source-sans-3'
import './globals.css'

export const metadata: Metadata = {
  title: 'Administração · Clube Nísia Floresta',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
