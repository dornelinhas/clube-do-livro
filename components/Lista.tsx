'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ENTIDADES, TIPOS_TAREFA, type Campo } from '@/lib/entidades'
import { CONFIRMADOS, alertasDeCiclo, temCPF, type Linha } from '@/lib/regras'
import { baixarCSV } from '@/lib/csv'

type Props = {
  tipo: string
  linhas: Linha[]
  ciclos?: Linha[]
  convidados?: Linha[]
  padrao?: Linha
  compacta?: boolean
}

export default function Lista({ tipo, linhas, ciclos = [], convidados = [], padrao = {}, compacta }: Props) {
  const e = ENTIDADES[tipo]
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [ciclo, setCiclo] = useState('')
  const [status, setStatus] = useState('')
  const [grupo, setGrupo] = useState('')
  const [abertas, setAbertas] = useState(true)
  const [editando, setEditando] = useState<Linha | null>(null)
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
      (tipo !== 'pendencias' || ((!grupo || l.kind === grupo) && (!abertas || (!l.sent_at && !l.resolved_at)))),
  )

  async function gravar(consulta: PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>) {
    setOcupado(true)
    setErro('')
    const { data, error } = await consulta
    setOcupado(false)
    if (error || !data?.length) {
      setErro('Não foi possível salvar. ' + (error?.message ?? 'Saia, entre de novo e tente outra vez.'))
      return false
    }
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
    const ok = await gravar(
      editando!.id ? tabela.update(valores).eq('id', editando!.id).select() : tabela.insert(valores).select(),
    )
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

  return (
    <section>
      {!compacta && !e.fixo && (
        <div className="filtros">
          <input placeholder="Buscar por nome" aria-label="Buscar por nome" value={busca} onChange={(x) => setBusca(x.target.value)} />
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
        </div>
      )}
      {tipo === 'pendencias' && !compacta && (
        <div className="filtros">
          {[['', 'Todas'], ...Object.entries(TIPOS_TAREFA)].map(([k, r]) => (
            <button key={k} className={grupo === k ? '' : 'leve'} onClick={() => setGrupo(k)}>
              {r} ({linhas.filter((l) => (!k || l.kind === k) && (!abertas || (!l.sent_at && !l.resolved_at))).length})
            </button>
          ))}
          <label className="linha"><input type="checkbox" checked={abertas} onChange={(x) => setAbertas(x.target.checked)} /> Só as abertas</label>
        </div>
      )}
      <div className="filtros">
        {!e.fixo && <button onClick={() => { setErro(''); setEditando({ ...padrao }) }}>Adicionar {e.nome}</button>}
        {e.csv && !compacta && (
          <button className="leve" onClick={() => baixarCSV(tipo, e.campos, visiveis, nomeCiclo)}>Exportar CSV</button>
        )}
        {!compacta && !e.fixo && <span>{visiveis.length} na lista</span>}
      </div>
      {erro && !editando && <p className="erro" role="alert">{erro}</p>}

      {visiveis.map((l) => (
        <article key={l.id} className="cartao">
          <h3>{tipo === 'ciclos' ? <Link href={`/ciclos/${l.id}`}>{e.titulo(l)}</Link> : e.titulo(l)}</h3>
          {l.contact_alert && <p className="alerta">{l.contact_alert}</p>}
          {tipo === 'ciclos' && alertasDeCiclo(l, convidados).alertas.map((a) => <p key={a} className="alerta">{a}</p>)}
          {tipo === 'ciclos' && (
            <p>Convidados: {convidados.filter((g) => g.cycle_id === l.id).map((g) => `${g.name} (${g.status})`).join('; ') || 'nenhum'}</p>
          )}
          {e.resumo(l, nomeCiclo(l.cycle_id)).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}
          {[l.url, l.document_url].filter((u) => /^https?:\/\//i.test(u ?? '')).map((u) => (
            <p key={u}><a href={u} target="_blank" rel="noopener noreferrer">Abrir documento</a></p>
          ))}
          <div className="botoes">
            {e.status && (
              <select aria-label={`Status de ${e.titulo(l)}`} disabled={ocupado} value={l[e.status.k] ?? ''} onChange={(x) => mudarStatus(l, x.target.value)}>
                {!l[e.status.k] && <option value="">Sem status</option>}
                {opcoes.map((o) => <option key={o}>{o}</option>)}
              </select>
            )}
            {e.acoes?.filter((a) => a.quando(l)).map((a) => (
              <button key={a.r} disabled={ocupado} onClick={() => atualizar(l.id, a.muda(l))}>{a.r}</button>
            ))}
            <button className="leve" onClick={() => { setErro(''); setEditando(l) }}>Editar</button>
            {!e.fixo && <button className="leve" disabled={ocupado} onClick={() => excluir(l)}>Excluir</button>}
          </div>
        </article>
      ))}
      {!visiveis.length && <p>Nada por aqui com esses filtros.</p>}

      {editando && (
        <div className="fundo">
          <form className="cartao janela" onSubmit={salvar} role="dialog" aria-modal="true">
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
            <div className="botoes">
              <button disabled={ocupado}>Salvar</button>
              <button type="button" className="leve" onClick={() => setEditando(null)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
