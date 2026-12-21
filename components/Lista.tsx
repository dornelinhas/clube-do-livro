'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ENTIDADES, TIPOS_TAREFA, type Campo } from '@/lib/entidades'
import { CONFIRMADOS, alertasDeCiclo, cabeFollowUp, temCPF, type Linha } from '@/lib/regras'
import { baixarCSV } from '@/lib/csv'
import { MESES, iniciais, situacaoDoCiclo, tom } from '@/lib/visual'
import { br } from '@/lib/regras'

type Props = {
  tipo: string
  linhas: Linha[]
  ciclos?: Linha[]
  convidados?: Linha[]
  parcerias?: Linha[]
  padrao?: Linha
  compacta?: boolean
}

export default function Lista({ tipo, linhas, ciclos = [], convidados = [], parcerias = [], padrao = {}, compacta }: Props) {
  const e = ENTIDADES[tipo]
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [ciclo, setCiclo] = useState('')
  const [status, setStatus] = useState('')
  const [grupo, setGrupo] = useState('')
  const [abertas, setAbertas] = useState(true)
  const [editando, setEditando] = useState<Linha | null>(null)
  const [aba, setAba] = useState(0)
  const [vendoId, setVendoId] = useState<string | null>(null)
  const [aviso, setAviso] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const nomeCiclo = (id: string) => ciclos.find((c) => c.id === id)?.month_name
  const temCiclo = !compacta && e.campos.some((c) => c.k === 'cycle_id')
  const opcoes = e.status
    ? [...new Set([...e.status.o, ...linhas.map((l) => l[e.status!.k]).filter(Boolean)])]
    : []
  const semAcento = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

  const visiveis = linhas.filter(
    (l) =>
      (!busca || semAcento([e.titulo(l), l.person_or_org, l.institution, l.contact_name].join(' ')).includes(semAcento(busca))) &&
      (!ciclo || l.cycle_id === ciclo) &&
      (!status || l[e.status!.k] === status) &&
      (!e.abas || compacta || e.abas[aba].f(l)) &&
      (tipo !== 'pendencias' || ((!grupo || l.kind === grupo) && (!abertas || (!l.sent_at && !l.resolved_at)))),
  )

  async function gravar(consulta: PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>) {
    setOcupado(true)
    setErro('')
    const { data, error } = await consulta
    setOcupado(false)
    if (error || !data?.length) {
      console.error(error)
      setErro('Não foi possível salvar. Confira os campos e tente de novo. Se continuar, saia e entre outra vez.')
      return false
    }
    setAviso('Salvo')
    router.refresh()
    return true
  }
  const atualizar = (id: string, muda: Linha) => gravar(createClient().from(e.tabela).update(muda).eq('id', id).select())

  function mudarStatus(l: Linha, novo: string) {
    if (tipo === 'convidados' && CONFIRMADOS.includes(novo) && !confirm(`${l.name} já aceitou? Só marque como confirmado depois do aceite.`)) return
    const muda: Linha = { [e.status!.k]: novo }
    if (tipo === 'parcerias') {
      muda.status = novo.charAt(0).toUpperCase() + novo.slice(1)
      if (['aceita', 'apoio confirmado'].includes(novo)) muda.is_active = true
      if (novo === 'encerrada sem responder') muda.is_active = false
    }
    atualizar(l.id, muda)
  }

  async function salvar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = new FormData(ev.currentTarget)
    const valores: Linha = {}
    for (const c of e.campos) {
      const v = String(form.get(c.k) ?? '').trim()
      if (c.t === 'simnao') valores[c.k] = form.has(c.k)
      else if (c.k === 'email') valores[c.k] = v
      else if (c.t === 'numero') valores[c.k] = v === '' ? null : Number(v)
      else valores[c.k] = v === '' ? null : v
      if (temCPF(v)) return setErro('Parece que há um CPF no texto. Apague antes de salvar.')
    }
    const tabela = createClient().from(e.tabela)
    const gravarValores = (v: Linha) =>
      editando!.id ? tabela.update(v).eq('id', editando!.id).select() : tabela.insert(v).select()
    let ok = await gravar(gravarValores(valores))
    // Se o banco ainda não tiver as colunas de ligação da pendência, salva sem elas.
    if (!ok && tipo === 'pendencias' && (valores.guest_id || valores.partnership_id)) {
      const { guest_id, partnership_id, ...semLigacao } = valores
      ok = await gravar(gravarValores(semLigacao))
      if (ok) setAviso('Salvo. A ligação com a pessoa entra depois do SQL no Supabase.')
    }
    if (ok) setEditando(null)
  }

  function excluir(l: Linha) {
    if (confirm(`Excluir "${e.titulo(l)}"? Essa ação não tem como desfazer pela tela.`))
      gravar(createClient().from(e.tabela).delete().eq('id', l.id).select())
  }

  function campo(c: Campo) {
    const v = editando![c.k]
    const base = { name: c.k, defaultValue: v ?? '', required: c.obrigatorio }
    if (c.t === 'longo') return <textarea rows={3} {...base} />
    if (c.t === 'simnao') return <input type="checkbox" name={c.k} defaultChecked={!!v} />
    if (c.t === 'ciclo')
      return (
        <select {...base}>
          <option value="">Sem ciclo</option>
          {ciclos.map((x) => <option key={x.id} value={x.id}>{x.month_name}</option>)}
        </select>
      )
    if (c.t === 'convidado' || c.t === 'parceria') {
      const pessoas = c.t === 'convidado' ? convidados : parcerias
      return (
        <select {...base}>
          <option value="">Sem ligação</option>
          {pessoas.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      )
    }
    if (c.t === 'opcoes')
      return (
        <select {...base}>
          <option value="">Escolha</option>
          {c.o!.map((o) => <option key={o} value={o}>{TIPOS_TAREFA[o] ?? o}</option>)}
        </select>
      )
    const type = c.t === 'data' ? 'date' : c.t === 'numero' ? 'number' : c.t === 'link' ? 'url' : 'text'
    return <input type={type} list={e.status?.k === c.k ? 'opcoes-status' : undefined} {...base} />
  }

  const vendo = linhas.find((l) => l.id === vendoId)

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 2500)
    return () => clearTimeout(t)
  }, [aviso])
  useEffect(() => {
    const fechar = (x: KeyboardEvent) => {
      if (x.key !== 'Escape') return
      if (editando) setEditando(null)
      else setVendoId(null)
    }
    addEventListener('keydown', fechar)
    return () => removeEventListener('keydown', fechar)
  }, [editando])

  const seletor = (l: Linha) =>
    e.status && (
      <select className={`selo ${tom(l[e.status.k])}`} aria-label={`Status de ${e.titulo(l)}`} disabled={ocupado} value={l[e.status.k] ?? ''} onChange={(x) => mudarStatus(l, x.target.value)}>
        {!l[e.status.k] && <option value="">Sem status</option>}
        {opcoes.map((o) => <option key={o}>{o}</option>)}
      </select>
    )
  // Pendência ligada a convidado ou parceria, pelo campo novo ou pelo nome exato.
  const ligado = (l: Linha) => {
    const convidado = convidados.find((g) => g.id === l.guest_id) ??
      (!l.guest_id && !l.partnership_id ? convidados.find((g) => g.name === l.person_or_org) : undefined)
    const parceria = !convidado
      ? parcerias.find((x) => x.id === l.partnership_id) ??
        (!l.guest_id && !l.partnership_id ? parcerias.find((x) => x.name === l.person_or_org) : undefined)
      : undefined
    return { convidado, parceria }
  }

  async function agir(l: Linha, x: { r: string; muda: (l: Linha) => Linha }) {
    const muda = x.muda(l)
    if (tipo !== 'pendencias' || (!muda.sent_at && !muda.resolved_at)) return atualizar(l.id, muda)
    const { convidado, parceria } = ligado(l)
    const pessoa = convidado ?? parceria
    if (pessoa && !confirm(`Marcar como ${muda.sent_at ? 'enviada' : 'resolvida'} e atualizar a próxima ação de ${pessoa.name}?`)) return
    if (!(await atualizar(l.id, muda))) return
    if (!pessoa) return
    const proxima = muda.sent_at ? 'Aguardar retorno' : null
    const tabela = convidado ? 'guests' : 'partnerships'
    const ajuste: Linha = { next_action: proxima }
    if (parceria && muda.sent_at) ajuste.status_group = 'aguardando retorno'
    const { error } = await createClient().from(tabela).update(ajuste).eq('id', pessoa.id).select()
    if (error) {
      console.error(error)
      setErro(`A pendência foi salva, mas não deu para atualizar ${pessoa.name}. Confira o registro dela.`)
    } else {
      setAviso(`Salvo. Próxima ação de ${pessoa.name} atualizada.`)
      router.refresh()
    }
  }

  const acoes = (l: Linha, todas?: boolean) => {
    const a = e.acoes?.filter((x) => x.quando(l)) ?? []
    return (todas ? a : a.slice(0, 1)).map((x) => (
      <button key={x.r} className="btn leve pequeno" disabled={ocupado} onClick={() => agir(l, x)}>{x.r}</button>
    ))
  }

  function marcador(l: Linha) {
    if (tipo === 'prazos')
      return l.date ? (
        <span className="data"><b>{l.date.slice(8)}</b>{MESES[Number(l.date.slice(5, 7)) - 1]}</span>
      ) : (
        <span className="data vazia"><b>?</b>sem data</span>
      )
    if (tipo === 'pendencias') return <span className={`ponto ${l.sent_at || l.resolved_at ? 'verde' : l.kind === 'aguardando_retorno' ? 'azul' : 'ouro'}`} />
    return <span className="avatar" aria-hidden="true">{iniciais(e.titulo(l))}</span>
  }

  const item = (l: Linha) => (
    <article key={l.id} className="item">
      {marcador(l)}
      <button className="item-texto" onClick={() => setVendoId(l.id)}>
        <strong>{e.titulo(l)}</strong>
        <span>{e.linha?.(l, nomeCiclo(l.cycle_id)).filter(Boolean).join(' · ')}</span>
        {l.contact_alert && <em className="etiqueta vermelho">{l.contact_alert}</em>}
        {tipo === 'convidados' && cabeFollowUp(l) && <em className="etiqueta">Cabe follow-up</em>}
      </button>
      <div className="item-acoes">
        {tipo === 'documentos' && /^https?:\/\//i.test(l.url) && <a className="btn leve pequeno" href={l.url} target="_blank" rel="noopener noreferrer">Abrir</a>}
        {seletor(l)}
        {tipo !== 'convidados' && acoes(l)}
      </div>
    </article>
  )

  // Agrupa a lista para ficar fácil de varrer com os olhos.
  function grupos(): [string, Linha[]][] {
    if (compacta) return [['', visiveis]]
    if (tipo === 'convidados')
      return [...ciclos.map((c): [string, Linha[]] => [`${c.month_name} · ${c.book_title}`, visiveis.filter((l) => l.cycle_id === c.id)]), ['Sem ciclo', visiveis.filter((l) => !l.cycle_id)]]
    if (tipo === 'pendencias')
      return Object.entries(TIPOS_TAREFA).map(([k, r]) => [r, visiveis.filter((l) => l.kind === k)])
    if (tipo === 'prazos') {
      const mes = (l: Linha) => (l.date ? new Date(l.date + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : 'Sem data definida')
      return [...new Set(visiveis.map(mes))].map((m) => [m, visiveis.filter((l) => mes(l) === m)])
    }
    return [['', visiveis]]
  }

  return (
    <section>
      {!compacta && !e.fixo && (
        <>
          {e.abas && (
            <div className="abas">
              {e.abas.map((a, i) => (
                <button key={a.r} className={aba === i ? 'ativa' : ''} onClick={() => setAba(i)}>{a.r}<b>{linhas.filter(a.f).length}</b></button>
              ))}
            </div>
          )}
          {tipo === 'pendencias' && (
            <div className="abas">
              {[['', 'Todas'], ...Object.entries(TIPOS_TAREFA)].map(([k, r]) => (
                <button key={k} className={grupo === k ? 'ativa' : ''} onClick={() => setGrupo(k)}>
                  {r}<b>{linhas.filter((l) => (!k || l.kind === k) && (!abertas || (!l.sent_at && !l.resolved_at))).length}</b>
                </button>
              ))}
            </div>
          )}
          <div className="filtros">
            <input type="search" placeholder="Buscar por nome" aria-label="Buscar por nome" value={busca} onChange={(x) => setBusca(x.target.value)} />
            {temCiclo && (
              <select aria-label="Filtrar por ciclo" value={ciclo} onChange={(x) => setCiclo(x.target.value)}>
                <option value="">Todos os ciclos</option>
                {ciclos.map((c) => <option key={c.id} value={c.id}>{c.month_name}</option>)}
              </select>
            )}
            {e.status && (
              <select aria-label="Filtrar por status" value={status} onChange={(x) => setStatus(x.target.value)}>
                <option value="">Todos os status</option>
                {opcoes.map((o) => <option key={o}>{o}</option>)}
              </select>
            )}
            {tipo === 'pendencias' && (
              <label className="linha"><input type="checkbox" checked={abertas} onChange={(x) => setAbertas(x.target.checked)} /> Só abertas</label>
            )}
            {e.csv && <button className="btn leve" onClick={() => baixarCSV(tipo, e.campos, visiveis, nomeCiclo)}>Exportar CSV</button>}
            <button className="btn" onClick={() => { setErro(''); setEditando({ ...padrao }) }}>+ Adicionar {e.nome}</button>
          </div>
        </>
      )}
      {erro && !editando && <p className="erro" role="alert">{erro}</p>}

      {tipo === 'ciclos' && !compacta ? (
        <div className="grade">
          {visiveis.map((l) => {
            const s = situacaoDoCiclo(l, convidados)
            return (
              <article key={l.id} className={`ciclo ${s.tom}`}>
                <Link href={`/ciclos/${l.id}`}>
                  <span className="mes">{l.month_name}</span>
                  <h3>{l.book_title}</h3>
                  <span className="autor">{l.book_author}</span>
                  <span className="quem"><em className={`selo ${s.tom}`}>{s.rotulo}</em>{s.nome}</span>
                  <span className="quando">Aula {br(l.class_date)}{l.class_time ? `, ${l.class_time}` : ''}</span>
                  {alertasDeCiclo(l, convidados).alertas.map((a) => <span key={a} className="etiqueta vermelho">{a}</span>)}
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        grupos().filter(([, g]) => g.length).map(([titulo, g]) => (
          <div key={titulo} className="grupo">
            {titulo && <h2>{titulo}<b>{g.length}</b></h2>}
            <div className="painel">{g.map(item)}</div>
          </div>
        ))
      )}
      {!visiveis.length && <p className="vazio">{tipo === 'pendencias' ? 'Nada pendente aqui.' : 'Nada por aqui com esses filtros.'}</p>}
      {compacta && !e.fixo && <button className="btn leve pequeno" onClick={() => { setErro(''); setEditando({ ...padrao }) }}>+ Adicionar {e.nome}</button>}

      {vendo && !editando && (
        <div className="fundo" onClick={() => setVendoId(null)}>
          <div className="gaveta" role="dialog" aria-modal="true" aria-label={e.titulo(vendo)} onClick={(x) => x.stopPropagation()}>
            <button className="fechar" aria-label="Fechar" onClick={() => setVendoId(null)}>×</button>
            <h2>{e.titulo(vendo)}</h2>
            {vendo.contact_alert && <p className="etiqueta vermelho">{vendo.contact_alert}</p>}
            <div className="botoes">{seletor(vendo)}{acoes(vendo, true)}</div>
            <dl>
              {e.campos.filter((c) => vendo[c.k] !== null && vendo[c.k] !== '' && vendo[c.k] !== undefined && !['name', 'title', 'contact_alert', e.status?.k].includes(c.k)).map((c) => (
                <div key={c.k}>
                  <dt>{c.r}</dt>
                  <dd>
                    {c.t === 'simnao' ? (vendo[c.k] ? 'Sim' : 'Não')
                      : c.t === 'data' ? br(vendo[c.k])
                      : c.t === 'ciclo' ? nomeCiclo(vendo[c.k])
                      : c.t === 'convidado' ? convidados.find((g) => g.id === vendo[c.k])?.name
                      : c.t === 'parceria' ? parcerias.find((x) => x.id === vendo[c.k])?.name
                      : c.t === 'link' && /^https?:\/\//i.test(vendo[c.k]) ? <a href={vendo[c.k]} target="_blank" rel="noopener noreferrer">Abrir link</a>
                      : (TIPOS_TAREFA[vendo[c.k]] ?? String(vendo[c.k]))}
                  </dd>
                </div>
              ))}
            </dl>
            {erro && <p className="erro" role="alert">{erro}</p>}
            <div className="botoes rodape">
              <button className="btn" onClick={() => { setErro(''); setEditando(vendo) }}>Editar</button>
              {!e.fixo && <button className="btn perigo" disabled={ocupado} onClick={() => excluir(vendo)}>Excluir</button>}
            </div>
          </div>
        </div>
      )}

      {editando && (
        <div className="fundo">
          <form className="gaveta" onSubmit={salvar} role="dialog" aria-modal="true">
            <h2>{editando.id ? 'Editar' : 'Adicionar'} {e.nome}</h2>
            {e.campos.map((c) => (
              <label key={c.k} className={c.t === 'simnao' ? 'linha' : ''}>
                {c.r}
                {campo(c)}
                {c.ajuda && <small>{c.ajuda}</small>}
              </label>
            ))}
            <datalist id="opcoes-status">{opcoes.map((o) => <option key={o} value={o} />)}</datalist>
            {erro && <p className="erro" role="alert">{erro}</p>}
            <div className="botoes rodape">
              <button className="btn" disabled={ocupado}>Salvar</button>
              <button type="button" className="btn leve" onClick={() => setEditando(null)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
      {aviso && <div className="aviso" role="status">{aviso}</div>}
    </section>
  )
}
