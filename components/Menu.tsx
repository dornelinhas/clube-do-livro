'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const ITENS = [
  ['/', 'Painel', 'M4 11 12 4l8 7v9h-5v-6H9v6H4z'],
  ['/pendencias', 'Pendências', 'M4 6h16v12H4zM4 7l8 6 8-6'],
  ['/ciclos', 'Ciclos', 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14'],
  ['/convidados', 'Convidados', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 7M18 14c3 1 4 3 4 6'],
  ['/parcerias', 'Parcerias', 'M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z'],
  ['/financiamento', 'Financiamento', 'M12 3v18M17 7c-1-4-10-3-10 1s10 3 10 8-9 5-10 1'],
  ['/prazos', 'Calendário', 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5'],
  ['/documentos', 'Documentos', 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7'],
  ['/historico', 'Histórico', 'M12 8v5l3 2M4 12a8 8 0 1 0 2-6M4 4v4h4'],
]

export default function Menu() {
  const atual = usePathname()
  const [mais, setMais] = useState(false)
  return (
    <nav className={mais ? 'menu aberto' : 'menu'} aria-label="Menu principal">
      {ITENS.map(([href, nome, d], i) => (
        <Link key={href} href={href} onClick={() => setMais(false)} className={[i > 3 ? 'extra' : '', (href === '/' ? atual === '/' : atual.startsWith(href)) ? 'ativo' : ''].join(' ')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
          <span>{nome}</span>
        </Link>
      ))}
      <button className="mais" aria-expanded={mais} onClick={() => setMais(!mais)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
        <span>Mais</span>
      </button>
    </nav>
  )
}
