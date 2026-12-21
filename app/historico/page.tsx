import Moldura from '@/components/Moldura'
import { createClient } from '@/lib/supabase/server'
import { ENTIDADES } from '@/lib/entidades'
import type { Linha } from '@/lib/regras'

const ACOES: Record<string, string> = { INSERT: 'Criou', UPDATE: 'Alterou', DELETE: 'Excluiu' }

export default async function Historico() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('change_log').select('*').order('created_at', { ascending: false }).limit(200)
  const quando = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Recife' })
  const mostrar = (v: unknown) => (v === null || v === '' ? 'vazio' : v === true ? 'sim' : v === false ? 'não' : String(v))

  return (
    <Moldura titulo="Histórico de alterações" sub="Quem mudou o quê, e quando.">
      {error && <p className="erro">Não foi possível ler o histórico agora. Tente de novo em alguns instantes.</p>}
      {data?.length === 0 && <p>Nenhuma alteração ainda.</p>}
      {data?.map((h: Linha) => {
        const e = Object.values(ENTIDADES).find((x) => x.tabela === h.table_name)!
        const registro = h.new_value ?? h.old_value
        const mudou = h.action === 'UPDATE' ? e.campos.filter((c) => h.old_value[c.k] !== h.new_value[c.k]) : []
        return (
          <article key={h.id} className="cartao registro">
            <h3>{ACOES[h.action]} {e.nome}: {e.titulo(registro)}</h3>
            <p>{quando.format(new Date(h.created_at))} · {h.changed_by ?? 'direto no Supabase'}</p>
            {mudou.map((c) => (
              <p key={c.k}>{c.r}: {c.t === 'ciclo' ? 'mudou' : `${mostrar(h.old_value[c.k])} → ${mostrar(h.new_value[c.k])}`}</p>
            ))}
          </article>
        )
      })}
    </Moldura>
  )
}
