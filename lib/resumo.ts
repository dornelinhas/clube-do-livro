import { CONFIRMADOS, br, hoje, tarefaAberta, type Linha } from './regras'

type Dados = { projeto: Linha; ciclos: Linha[]; convidados: Linha[]; parcerias: Linha[]; financiamento: Linha[]; pendencias: Linha[] }

// Regra: nenhum nome de quem não aceitou entra no texto. Por isso as observações não são copiadas.
export function gerarResumo(d: Dados, emAndamento: boolean) {
  const aceitou = (g: Linha) => CONFIRMADOS.includes(g.status)
  const interessado = (g: Linha) => g.status === 'Interesse confirmado'
  const L: string[] = [
    `CLUBE NÍSIA FLORESTA: RESUMO DE ${br(hoje())}`,
    '',
    d.projeto.description,
    'A participação é gratuita. Nesta edição não há cachê garantido para as pessoas convidadas.',
    '',
    'CICLOS E CONVIDADOS',
  ]
  for (const c of d.ciclos) {
    const g = d.convidados.filter((x) => x.cycle_id === c.id)
    L.push('', `${c.month_name}: ${c.book_title}, ${c.book_author}`)
    L.push(`Guia ${br(c.guide_date)}, debate ${br(c.debate_date)}, aula ${br(c.class_date)}${c.class_time ? ', ' + c.class_time : ''}`)
    const sim = g.filter(aceitou).map((x) => x.name)
    const talvez = g.filter(interessado).map((x) => x.name)
    if (sim.length) L.push(`Confirmado: ${sim.join(', ')}`)
    if (talvez.length) L.push(`Interesse confirmado, data ainda a fechar (não anunciar): ${talvez.join(', ')}`)
    if (!sim.length && !talvez.length) L.push('Convidado a confirmar.')
  }
  const ativas = d.parcerias.filter((p) => p.is_active)
  L.push('', 'PARCERIAS E APOIOS CONFIRMADOS')
  ativas.forEach((p) => L.push(`${p.name}: ${p.offer ?? ''}`))
  if (emAndamento) {
    L.push('', 'PARCERIAS EM ANDAMENTO (uso interno, não anunciar)')
    d.parcerias.filter((p) => !p.is_active && p.status_group !== 'encerrada sem responder').forEach((p) => L.push(`${p.name}: ${p.status}`))
  }
  L.push('', 'FINANCIAMENTO')
  d.financiamento.forEach((f) => L.push(`${f.name}: ${f.status ?? 'sem status'}${f.deadline ? ', prazo ' + br(f.deadline) : ''}`))

  L.push('', 'PENDÊNCIAS ABERTAS (uso interno)')
  let ocultas = 0
  for (const t of d.pendencias.filter(tarefaAberta)) {
    const texto = `${t.title} ${t.person_or_org ?? ''}`
    const citaQuemNaoAceitou = d.convidados.some(
      (g) => !aceitou(g) && !interessado(g) && (g.id === t.guest_id || texto.includes(g.name) || new RegExp(`(^|\\s)${g.name.split(' ')[0]}(\\s|$|,)`).test(texto)),
    )
    if (citaQuemNaoAceitou) ocultas++
    else L.push(`${t.title} (${t.person_or_org ?? ''})`)
  }
  if (ocultas) L.push(`Mais ${ocultas} pendência(s) sobre convites, visíveis só na plataforma.`)
  return L.join('\n')
}
