import { sair } from '@/app/actions'
import Menu from './Menu'

export default function Moldura({ titulo, sub, children }: { titulo: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="casca">
      <aside>
        <div className="marca">
          <img src="/simbolo.png" alt="" />
          <span>Nísia<br />Floresta</span>
        </div>
        <Menu />
        <form action={sair} className="sair"><button>Sair</button></form>
      </aside>
      <main>
        <div className="cabeca">
          <h1>{titulo}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {children}
        <form action={sair} className="sair-celular"><button className="btn leve">Sair da conta</button></form>
      </main>
    </div>
  )
}
