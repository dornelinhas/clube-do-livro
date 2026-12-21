import type { Campo } from './entidades'
import { TIPOS_TAREFA } from './entidades'
import { hoje, type Linha } from './regras'

export function baixarCSV(nome: string, campos: Campo[], linhas: Linha[], nomeCiclo: (id: string) => string | undefined) {
  if (!confirm('O arquivo pode conter e-mails de contato e anotações internas. Não compartilhe. Baixar?')) return
  const celula = (v: unknown) => {
    let s = v === true ? 'sim' : v === false ? 'não' : String(v ?? '')
    if (/^[=+\-@]/.test(s)) s = "'" + s // evita que a planilha execute o texto como fórmula
    return `"${s.replaceAll('"', '""')}"`
  }
  const texto = [
    campos.map((c) => celula(c.r)).join(';'),
    ...linhas.map((l) =>
      campos.map((c) => celula(c.t === 'ciclo' ? nomeCiclo(l[c.k]) : c.k === 'kind' ? (TIPOS_TAREFA[l[c.k]] ?? l[c.k]) : l[c.k])).join(';'),
    ),
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + texto], { type: 'text/csv;charset=utf-8' }))
  a.download = `nisia-${nome}-${hoje()}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}
