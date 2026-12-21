import Link from 'next/link'
import { sair } from '@/app/actions'

const MENU = [
  ['/', 'Painel'], ['/pendencias', 'Pendências'], ['/ciclos', 'Ciclos'], ['/convidados', 'Convidados'],
  ['/parcerias', 'Parcerias'], ['/financiamento', 'Financiamento'], ['/prazos', 'Calendário'],
  ['/documentos', 'Documentos'], ['/historico', 'Histórico'],
]

export default function Moldura({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <>
      <header>
        <div className="topo">
          <img src="/simbolo.png" alt="" />
          <strong>Clube Nísia Floresta</strong>
          <form action={sair}><button className="leve">Sair</button></form>
        </div>
        <nav>{MENU.map(([h, r]) => <Link key={h} href={h}>{r}</Link>)}</nav>
      </header>
      <main>
        <h1>{titulo}</h1>
        {children}
      </main>
    </>
  )
}
