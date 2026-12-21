import { CONFIRMADOS, ESPERANDO, type Linha } from './regras'

// Cor do selo de status: verde = fechado, ouro = depende de mim, azul = aguardando, cinza = encerrado.
export function tom(status = '') {
  const s = status.toLowerCase()
  if (/não feitos|decisão|resposta pronta|rascunho|interesse|a fazer|pendente|standby|em espera|sem confirmação|sem divulgação/.test(s)) return 'ouro'
  if (/recus|indispon|encerrad|não aprovado/.test(s)) return 'cinza'
  if (/confirmad|fechado|aceita|feito|aprovado|enviad|resolvid/.test(s)) return 'verde'
  return 'azul'
}

export function situacaoDoCiclo(c: Linha, convidados: Linha[]) {
  const g = convidados.filter((x) => x.cycle_id === c.id)
  const sim = g.find((x) => CONFIRMADOS.includes(x.status))
  if (sim) return { tom: 'verde', rotulo: 'Confirmado', nome: sim.name as string }
  const quase = g.find((x) => x.status === 'Interesse confirmado')
  if (quase) return { tom: 'ouro', rotulo: 'Interesse', nome: quase.name as string }
  const n = g.filter((x) => ESPERANDO.includes(x.status)).length
  const reservado = g.find((x) => x.status === 'Reservado em standby')
  if (reservado) return { tom: 'ouro', rotulo: 'Em standby', nome: reservado.name as string }
  return { tom: 'azul', rotulo: 'Em aberto', nome: n ? `${n} aguardando` : 'Sem convidado' }
}

export const iniciais = (nome: string) => {
  const p = nome.split(/\s+/).filter((x) => x.length > 2)
  return ((p[0]?.[0] ?? nome[0]) + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()
}

export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
