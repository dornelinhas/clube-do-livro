import Link from 'next/link'
import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'
import { CONFIRMADOS, ESPERANDO, REGRAS, alertasDeCiclo, br, diasAte, hoje, tarefaAberta } from '@/lib/regras'
import { MESES, situacaoDoCiclo } from '@/lib/visual'

export default async function Painel() {
  const [ciclos, convidados, parcerias, pendencias, prazos, projeto] = await Promise.all(
    ['cycles', 'guests', 'partnerships', 'tasks', 'deadlines', 'project_info'].map(ler),
  )
  const abertas = pendencias.filter(tarefaAberta)
  const prontas = abertas.filter((t) => t.kind === 'resposta_pronta')
  const decisoes = abertas.filter((t) => t.kind === 'decisao_pendente')
  const quantos = (s: string[]) => convidados.filter((g) => s.includes(g.status)).length
  const numeros: [string, number, string][] = [
    ['confirmados', quantos(CONFIRMADOS), '/convidados'],
    ['com interesse', quantos(['Interesse confirmado']), '/convidados'],
    ['convites em acompanhamento', quantos(ESPERANDO), '/convidados'],
    ['parcerias ativas', parcerias.filter((p) => p.is_active).length, '/parcerias'],
    ['pendências abertas', abertas.length, '/pendencias'],
    ['e-mails enviados', projeto[0]?.emails_sent ?? 0, '/documentos'],
  ]
  const proximos = prazos.filter((p) => p.date && (diasAte(p.date) >= 0 || p.status === 'Pendente')).slice(0, 5)
  const semData = prazos.filter((p) => !p.date && !['Feito', 'Confirmada'].includes(p.status))
  const alertas: { texto: string; href: string }[] = [
    ...ciclos.flatMap((c) =>
      alertasDeCiclo(c, convidados).alertas.map((a) => ({ texto: `${c.month_name}: ${a}`, href: `/ciclos/${c.id}` })),
    ),
    ...abertas
      .filter((x) => x.due_date && diasAte(x.due_date) < 0)
      .map((x) => ({ texto: `Pendência vencida em ${br(x.due_date)}: ${x.title}`, href: '/pendencias' })),
    ...prazos
      .filter((x) => x.date && diasAte(x.date) >= 0 && diasAte(x.date) <= 30 && x.status !== 'Feito')
      .map((x) => ({ texto: `Prazo em ${diasAte(x.date)} dias: ${x.title}`, href: '/prazos' })),
  ]
  const numerosDe = projeto[0]?.updated_at ? br(String(projeto[0].updated_at).slice(0, 10)) : null
  const data = new Date(hoje() + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <Moldura titulo="Olá, Anne" sub={`Hoje é ${data}. ${prontas.length} respostas prontas e ${decisoes.length} decisões esperam por você.`}>
      <div className="numeros">
        {numeros.map(([r, n, h]) => <Link key={r} href={h}><strong>{n}</strong>{r}</Link>)}
      </div>

      <p className="nota-numeros">
        E-mails enviados é número manual{numerosDe ? `, atualizado em ${numerosDe}` : ''}. Para ajustar, abra{' '}
        <Link href="/documentos">Documentos</Link>, em Dados e números do projeto. Convites em acompanhamento conta
        quem está aguardando, em conversa ou em avaliação.
      </p>

      {alertas.length > 0 && (
        <>
          <h2 className="secao">Alertas</h2>
          <div className="painel texto">
            {alertas.map((a, i) => (
              <p key={i}><Link href={a.href}>{a.texto}</Link></p>
            ))}
          </div>
        </>
      )}

      <h2 className="secao">O ano em 10 livros <Link href="/ciclos">ver ciclos</Link></h2>
      <div className="trilha">
        {ciclos.map((c) => {
          const s = situacaoDoCiclo(c, convidados)
          return (
            <Link key={c.id} href={`/ciclos/${c.id}`} className={s.tom}>
              <b>{c.month_name.slice(0, 3)}</b>
              <span>{c.book_title}</span>
              <small>{s.rotulo}</small>
            </Link>
          )
        })}
      </div>

      <div className="colunas">
        <div>
          <h2 className="secao">Para enviar <Link href="/pendencias">ver todas</Link></h2>
          <Lista tipo="pendencias" linhas={prontas} ciclos={ciclos} convidados={convidados} parcerias={parcerias} padrao={{ kind: 'resposta_pronta' }} compacta />
          <h2 className="secao">Para decidir</h2>
          <Lista tipo="pendencias" linhas={decisoes} ciclos={ciclos} convidados={convidados} parcerias={parcerias} padrao={{ kind: 'decisao_pendente' }} compacta />
        </div>
        <div>
          <h2 className="secao">Próximos prazos <Link href="/prazos">calendário</Link></h2>
          <div className="painel">
            {proximos.map((p) => (
              <div key={p.id} className="item">
                <span className="data"><b>{p.date.slice(8)}</b>{MESES[Number(p.date.slice(5, 7)) - 1]}</span>
                <div className="item-texto">
                  <strong>{p.title}</strong>
                  <span>{diasAte(p.date) < 0 ? `Atrasado desde ${br(p.date)}` : `Em ${diasAte(p.date)} dias`}{p.time ? ` · ${p.time}` : ''}</span>
                </div>
              </div>
            ))}
          </div>
          {semData.length > 0 && (
            <>
              <h2 className="secao">Decisões e prazos sem data</h2>
              <div className="painel">
                {semData.map((x) => (
                  <div key={x.id} className="item">
                    <span className="data vazia"><b>?</b>sem data</span>
                    <div className="item-texto">
                      <strong>{x.title}</strong>
                      <span>{[x.status, x.notes].filter(Boolean).join(' · ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          <h2 className="secao">Atenção aos contatos</h2>
          <div className="painel texto">
            {[...convidados, ...parcerias].filter((x) => x.contact_alert).map((x) => <p key={x.id}><strong>{x.name}.</strong> {x.contact_alert}</p>)}
          </div>
          <details className="painel texto">
            <summary>Regras do projeto</summary>
            <ul>{REGRAS.map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
        </div>
      </div>
    </Moldura>
  )
}
