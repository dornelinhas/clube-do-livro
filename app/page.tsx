import Link from 'next/link'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'
import { CONFIRMADOS, REGRAS, alertasDeCiclo, br, cabeFollowUp, diasAte, tarefaAberta } from '@/lib/regras'

export default async function Painel() {
  const [ciclos, convidados, parcerias, pendencias, prazos, projeto] = await Promise.all(
    ['cycles', 'guests', 'partnerships', 'tasks', 'deadlines', 'project_info'].map(ler),
  )
  const abertas = pendencias.filter(tarefaAberta)
  const quantos = (s: string[]) => convidados.filter((g) => s.includes(g.status)).length
  const numeros: [string, number, string][] = [
    ['Ciclos', ciclos.length, '/ciclos'],
    ['Convidados confirmados', quantos(CONFIRMADOS), '/convidados'],
    ['Interessados', quantos(['Interesse confirmado']), '/convidados'],
    ['Aguardando resposta', quantos(['Aguardando resposta']), '/convidados'],
    ['Parcerias ativas', parcerias.filter((p) => p.is_active).length, '/parcerias'],
    ['E-mails enviados', projeto[0]?.emails_sent ?? 0, '/documentos'],
    ['Pendências abertas', abertas.length, '/pendencias'],
  ]
  const alertas = ciclos.map((c) => ({ c, ...alertasDeCiclo(c, convidados) }))
  const semConfirmacao = alertas.filter((a) => !a.confirmado)
  const proximos = prazos.filter((p) => p.date && diasAte(p.date) >= 0).slice(0, 6)
  const atrasados = prazos.filter((p) => p.date && diasAte(p.date) < 0 && p.status === 'Pendente')
  const lista = (kind: string) => abertas.filter((t) => t.kind === kind)

  return (
    <Moldura titulo="Painel">
      <div className="numeros">
        {numeros.map(([r, n, h]) => <Link key={r} href={h} className="cartao"><strong>{n}</strong>{r}</Link>)}
      </div>

      <div className="cartao">
        <h2><Link href="/pendencias">Respostas prontas aguardando envio ({lista('resposta_pronta').length})</Link></h2>
        <ul>{lista('resposta_pronta').map((t) => <li key={t.id}>{t.title} ({t.person_or_org})</li>)}</ul>
        <h2><Link href="/pendencias">Decisões pendentes ({lista('decisao_pendente').length})</Link></h2>
        <ul>{lista('decisao_pendente').map((t) => <li key={t.id}>{t.title}</li>)}</ul>
      </div>

      <div className="cartao">
        <h2>Próximos prazos</h2>
        <ul>
          {atrasados.map((p) => <li key={p.id} className="erro">Atrasado: {br(p.date)} · {p.title}</li>)}
          {proximos.map((p) => <li key={p.id}>{br(p.date)}{p.time ? `, ${p.time}` : ''} · {p.title} (em {diasAte(p.date)} dias)</li>)}
        </ul>
      </div>

      <div className="cartao">
        <h2>Ciclos que pedem atenção</h2>
        <ul>
          {alertas.filter((a) => a.alertas.length).map((a) => (
            <li key={a.c.id}><Link href={`/ciclos/${a.c.id}`}>{a.c.month_name}</Link>: {a.alertas.join('. ')}</li>
          ))}
        </ul>
        <h2>Ainda sem confirmação ({semConfirmacao.length})</h2>
        <p>{semConfirmacao.map((a) => a.c.month_name).join(', ')}</p>
      </div>

      <div className="cartao">
        <h2>Contatos com restrição</h2>
        <ul>
          {[...convidados, ...parcerias].filter((x) => x.contact_alert).map((x) => <li key={x.id}><strong>{x.name}:</strong> {x.contact_alert}</li>)}
        </ul>
        <p>Convidados que ainda podem receber follow-up: {convidados.filter(cabeFollowUp).length}. Sempre na conversa original.</p>
      </div>

      <details className="cartao">
        <summary>Regras do projeto</summary>
        <ul>{REGRAS.map((r) => <li key={r}>{r}</li>)}</ul>
      </details>
    </Moldura>
  )
}
