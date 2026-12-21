import Link from 'next/link'
import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'
import { CONFIRMADOS, ESPERANDO, REGRAS, alertasDeCiclo, br, diasAte, hoje, tarefaAberta } from '@/lib/regras'
import { MESES, situacaoDoCiclo } from '@/lib/visual'

type Alerta = { tipo: 'prazo' | 'vencida' | 'ciclo' | 'duplicado'; titulo: string; detalhe: string; selo: string; href: string }

const ICONES: Record<string, string> = {
  confirmado: 'M5 13l4 4L19 7',
  interesse: 'M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z',
  acompanhamento: 'M4 6h16v12H4zM4 7l8 6 8-6',
  parcerias: 'M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-5 9c0-4 2-6 5-6s5 2 5 6M16 4a4 4 0 0 1 0 8M17 15c2 1 4 3 4 6',
  pendencias: 'M12 8v5M12 16.5h.01M10 3h4l8 17H2z',
  emails: 'M22 3 11 14M22 3l-7 19-4-8-8-4z',
  prazo: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',
  vencida: 'M12 8v5M12 16.5h.01M10 3h4l8 17H2z',
  ciclo: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14',
  duplicado: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 7M18 14c3 1 4 3 4 6',
}

function Icone({ nome }: { nome: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icone">
      <path d={ICONES[nome]} />
    </svg>
  )
}

function CartaoAlerta({ a }: { a: Alerta }) {
  return (
    <Link href={a.href} className={`alerta ${a.tipo}`}>
      <span className="alerta-icone"><Icone nome={a.tipo} /></span>
      <span className="alerta-texto">
        <strong>{a.titulo}</strong>
        <span>{a.detalhe}</span>
      </span>
      <em className="alerta-selo">{a.selo}</em>
      <span className="seta" aria-hidden="true">→</span>
    </Link>
  )
}

export default async function Painel() {
  const [ciclos, convidados, parcerias, pendencias, prazos, projeto] = await Promise.all(
    ['cycles', 'guests', 'partnerships', 'tasks', 'deadlines', 'project_info'].map(ler),
  )
  const abertas = pendencias.filter(tarefaAberta)
  const prontas = abertas.filter((t) => t.kind === 'resposta_pronta')
  const decisoes = abertas.filter((t) => t.kind === 'decisao_pendente')
  const quantos = (s: string[]) => convidados.filter((g) => s.includes(g.status)).length
  const numeros: { rotulo: string; valor: number; href: string; icone: string; tom: string }[] = [
    { rotulo: 'confirmados', valor: quantos(CONFIRMADOS), href: '/convidados', icone: 'confirmado', tom: 'verde' },
    { rotulo: 'com interesse', valor: quantos(['Interesse confirmado']), href: '/convidados', icone: 'interesse', tom: 'ouro' },
    { rotulo: 'convites em acompanhamento', valor: quantos(ESPERANDO), href: '/convidados', icone: 'acompanhamento', tom: 'azul' },
    { rotulo: 'parcerias ativas', valor: parcerias.filter((p) => p.is_active).length, href: '/parcerias', icone: 'parcerias', tom: 'verde' },
    { rotulo: 'pendências abertas', valor: abertas.length, href: '/pendencias', icone: 'pendencias', tom: 'ouro' },
    { rotulo: 'e-mails enviados', valor: projeto[0]?.emails_sent ?? 0, href: '/documentos', icone: 'emails', tom: 'cinza' },
  ]
  const proximos = prazos.filter((p) => p.date && (diasAte(p.date) >= 0 || p.status === 'Pendente')).slice(0, 5)
  const semData = prazos.filter((p) => !p.date && !['Feito', 'Confirmada'].includes(p.status))

  const urgentes: Alerta[] = [
    ...abertas
      .filter((x) => x.due_date && diasAte(x.due_date) < 0)
      .map((x): Alerta => ({ tipo: 'vencida', titulo: x.title, detalhe: `Pendência vencida em ${br(x.due_date)}`, selo: 'vencida', href: '/pendencias' })),
    ...prazos
      .filter((x) => x.date && diasAte(x.date) >= 0 && diasAte(x.date) <= 30 && x.status !== 'Feito')
      .sort((a, b) => diasAte(a.date) - diasAte(b.date))
      .map((x): Alerta => ({
        tipo: 'prazo',
        titulo: x.title,
        detalhe: `Prazo em ${br(x.date)}${x.time ? `, ${x.time}` : ''}`,
        selo: diasAte(x.date) === 0 ? 'hoje' : diasAte(x.date) === 1 ? 'amanhã' : `em ${diasAte(x.date)} dias`,
        href: '/prazos',
      })),
    ...ciclos.flatMap((c) =>
      alertasDeCiclo(c, convidados).alertas
        .filter((a) => a.startsWith('Sem confirmação'))
        .map((a): Alerta => ({ tipo: 'ciclo', titulo: `${c.month_name} sem confirmação`, detalhe: a.replace('Sem confirmação e ', ''), selo: 'ciclo', href: `/ciclos/${c.id}` })),
    ),
  ]
  const duplicados: Alerta[] = ciclos.flatMap((c) =>
    alertasDeCiclo(c, convidados).alertas
      .filter((a) => !a.startsWith('Sem confirmação'))
      .map((a): Alerta => ({
        tipo: 'duplicado',
        titulo: c.month_name,
        detalhe: a,
        selo: a.match(/^\d+/)?.[0] ?? '1',
        href: `/ciclos/${c.id}`,
      })),
  )
  const totalAlertas = urgentes.length + duplicados.length
  const duplicadosVisiveis = duplicados.slice(0, Math.max(0, 6 - urgentes.length))
  const duplicadosExtras = duplicados.slice(duplicadosVisiveis.length)

  const numerosDe = projeto[0]?.updated_at ? br(String(projeto[0].updated_at).slice(0, 10)) : null
  const data = new Date(hoje() + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  const contatos = [...convidados, ...parcerias].filter((x) => x.contact_alert)

  return (
    <Moldura titulo="Olá, Anne" sub={`Hoje é ${data}.`}>
      <section className="hoje" aria-label="Resumo do dia">
        <Link href="/pendencias" className="hoje-cartao principal">
          <span className="hoje-numero">{prontas.length}</span>
          <span className="hoje-texto">
            <strong>respostas prontas para enviar</strong>
            <span>Textos preparados, esperando só o seu envio.</span>
          </span>
          <span className="hoje-acao">Ver pendências <span aria-hidden="true">→</span></span>
        </Link>
        <Link href="/pendencias" className="hoje-cartao">
          <span className="hoje-numero">{decisoes.length}</span>
          <span className="hoje-texto">
            <strong>decisões esperando por você</strong>
            <span>Escolhas que só você pode fechar.</span>
          </span>
          <span className="hoje-acao">Decidir <span aria-hidden="true">→</span></span>
        </Link>
      </section>

      <div className="numeros">
        {numeros.map((n) => (
          <Link key={n.rotulo} href={n.href} className={n.tom}>
            <span className="numero-topo">
              <span className="numero-icone"><Icone nome={n.icone} /></span>
              <span className="seta" aria-hidden="true">→</span>
            </span>
            <strong>{n.valor}</strong>
            <span className="numero-rotulo">{n.rotulo}</span>
          </Link>
        ))}
      </div>
      <details className="nota-numeros">
        <summary>Como os números são contados</summary>
        <p>
          E-mails enviados é número manual{numerosDe ? `, atualizado em ${numerosDe}` : ''}. Para ajustar, abra{' '}
          <Link href="/documentos">Documentos</Link>, em Dados e números do projeto. Convites em acompanhamento conta
          quem está aguardando, em conversa ou em avaliação.
        </p>
      </details>

      <h2 className="secao">
        Alertas
        {totalAlertas > 0 && <span className="secao-conta">{totalAlertas}</span>}
      </h2>
      {totalAlertas === 0 ? (
        <p className="vazio bonito">
          <strong>Nenhum alerta agora.</strong>
          <span>Está tudo sob controle por aqui.</span>
        </p>
      ) : (
        <>
          {urgentes.length > 0 && (
            <div className="alertas urgentes">
              {urgentes.map((a, i) => <CartaoAlerta key={`u${i}`} a={a} />)}
            </div>
          )}
          {duplicados.length > 0 && (
            <>
              <p className="alertas-legenda">Ciclos com mais de um nome para a mesma aula. Se mais de um aceitar, será preciso escolher com cuidado.</p>
              <div className="alertas grade-duplicados">
                {duplicadosVisiveis.map((a, i) => <CartaoAlerta key={`d${i}`} a={a} />)}
              </div>
              {duplicadosExtras.length > 0 && (
                <details className="ver-todos">
                  <summary>Ver todos os ciclos ({duplicadosExtras.length} a mais)</summary>
                  <div className="alertas grade-duplicados">
                    {duplicadosExtras.map((a, i) => <CartaoAlerta key={`x${i}`} a={a} />)}
                  </div>
                </details>
              )}
            </>
          )}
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
          {proximos.length === 0 ? (
            <p className="vazio bonito">
              <strong>Nenhum prazo próximo.</strong>
              <span>Quando algo entrar no calendário, aparece aqui.</span>
            </p>
          ) : (
            <div className="painel">
              {proximos.map((p) => (
                <div key={p.id} className="item">
                  <span className="data"><b>{p.date.slice(8)}</b>{MESES[Number(p.date.slice(5, 7)) - 1]}</span>
                  <div className="item-texto">
                    <strong>{p.title}</strong>
                    <span>{diasAte(p.date) < 0 ? `Atrasado desde ${br(p.date)}` : diasAte(p.date) === 0 ? 'Hoje' : diasAte(p.date) === 1 ? 'Amanhã' : `Em ${diasAte(p.date)} dias`}{p.time ? ` · ${p.time}` : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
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
          {contatos.length === 0 ? (
            <p className="vazio bonito">
              <strong>Nenhum contato pede atenção.</strong>
              <span>Sem alerta de contato no momento.</span>
            </p>
          ) : (
            <div className="painel texto">
              {contatos.map((x) => <p key={x.id}><strong>{x.name}.</strong> {x.contact_alert}</p>)}
            </div>
          )}
          <details className="painel texto regras">
            <summary>Regras do projeto</summary>
            <ul>{REGRAS.map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
        </div>
      </div>
    </Moldura>
  )
}
