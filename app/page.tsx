import { createClient } from '@/lib/supabase/server'
import { sair } from './actions'

// Tela da Etapa 1: confere se o banco está ligado. O painel completo vem na Etapa 2.
const TABELAS = [
  ['Ciclos', 'cycles', 10],
  ['Convidados', 'guests', 39],
  ['Parcerias', 'partnerships', 19],
  ['Financiamento', 'funding', 8],
  ['Pendências', 'tasks', 19],
  ['Prazos', 'deadlines', 14],
  ['Documentos', 'documents', 3],
] as const

export default async function Inicio() {
  const supabase = await createClient()
  const linhas = await Promise.all(
    TABELAS.map(async ([nome, tabela, inicial]) => {
      const { count, error } = await supabase.from(tabela).select('*', { count: 'exact', head: true })
      return { nome, inicial, total: error ? null : count }
    }),
  )
  return (
    <main>
      <img className="logo" src="/logo.png" alt="Clube de leitura Nísia Floresta" />
      <div className="cartao">
        <h1>Conferência do banco</h1>
        <table>
          <thead>
            <tr><th>Parte</th><th>No banco</th><th>Em 21/12/2026</th></tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.nome}>
                <td>{l.nome}</td>
                <td>{l.total ?? 'erro'}</td>
                <td>{l.inicial}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={sair}>
          <button type="submit">Sair</button>
        </form>
      </div>
    </main>
  )
}
