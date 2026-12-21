export type Linha = Record<string, any>

export const REGRAS = [
  'Participação no clube é gratuita.',
  'Não anunciar convidado sem aceite. Interesse confirmado não é confirmação de data.',
  'Nesta edição não há cachê garantido. Diga isso com sinceridade em todo convite.',
  'Follow-up sempre como resposta na conversa original do e-mail. Quem já recebeu um sai da lista.',
  'Só usar e-mail institucional ou publicado em fonte pública. Nunca inventar e-mail.',
  'Nunca dizer que um contato foi descoberto por IA.',
  'Não guardar CPF, senha, documento pessoal ou chave secreta na plataforma.',
]

export const CONFIRMADOS = ['Confirmado', 'Confirmada']
export const ESPERANDO = [
  'Aguardando resposta', 'Aguardando encaminhamento', 'Em conversa', 'Em avaliação de agenda',
  'Em avaliação de agenda e cachê', 'Em contato pela agência',
]

export const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Recife' }).format(new Date())
export const br = (d?: string | null) => (d ? d.slice(0, 10).split('-').reverse().join('/') : '')
export const diasAte = (d: string) => Math.round((Date.parse(d) - Date.parse(hoje())) / 86400000)

export const tarefaAberta = (t: Linha) => !t.sent_at && !t.resolved_at

export const cabeFollowUp = (g: Linha) =>
  g.status === 'Aguardando resposta' && !!g.invite_sent_at && !g.follow_up_sent_at && !g.replied_at && !g.contact_alert

export const temCPF = (texto: string) => /\d{3}\.\d{3}\.\d{3}-\d{2}|cpf\D{0,6}\d{11}/i.test(texto)

export function alertasDeCiclo(c: Linha, convidados: Linha[]) {
  const doCiclo = convidados.filter((g) => g.cycle_id === c.id)
  const confirmado = doCiclo.some((g) => CONFIRMADOS.includes(g.status))
  const esperando = doCiclo.filter((g) => ESPERANDO.includes(g.status)).length
  const alertas: string[] = []
  if (esperando > 1) alertas.push(`${esperando} nomes aguardando a mesma aula`)
  else if (esperando === 1 && confirmado) alertas.push('Já há confirmação e ainda 1 nome aguardando')
  if (!confirmado && c.class_date) {
    const dias = diasAte(c.class_date)
    if (dias >= 0 && dias < 60) alertas.push(`Sem confirmação e faltam ${dias} dias para a aula`)
  }
  return { confirmado, esperando, alertas }
}
