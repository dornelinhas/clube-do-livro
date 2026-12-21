import { createClient } from './supabase/server'
import type { Linha } from './regras'

const ORDEM: Record<string, string> = {
  cycles: 'month_number', guests: 'name', partnerships: 'name', funding: 'name',
  tasks: 'created_at', documents: 'title', deadlines: 'date', project_info: 'name',
}

export async function ler(tabela: string): Promise<Linha[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from(tabela).select('*').order(ORDEM[tabela]).order('id')
  if (error) { console.error(`Erro ao ler ${tabela}`, error); throw new Error('Não foi possível carregar os dados.') }
  return data
}
