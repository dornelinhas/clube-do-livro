import Link from 'next/link'
import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'
import { br } from '@/lib/regras'

export default async function Pagina() {
  const [prazos, ciclos] = await Promise.all([ler('deadlines'), ler('cycles')])
  const datas = ciclos
    .flatMap((c) => [['Guia', c.guide_date], ['Debate', c.debate_date], ['Aula', c.class_date]].map(([tipo, data]) => ({ c, tipo, data })))
    .filter((x) => x.data)
    .sort((a, b) => a.data.localeCompare(b.data))
  return (
    <Moldura titulo="Calendário de prazos" sub="Compromissos em ordem de data.">
      <details className="cartao">
        <summary>Ver as datas de todos os ciclos</summary>
        {datas.map((x) => (
          <p key={x.c.id + x.tipo}>{br(x.data)} · {x.tipo} de <Link href={`/ciclos/${x.c.id}`}>{x.c.month_name}</Link></p>
        ))}
      </details>
      <Lista tipo="prazos" linhas={prazos} />
    </Moldura>
  )
}
