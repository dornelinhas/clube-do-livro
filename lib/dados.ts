import { createClient } from './supabase/server'
import type { Linha } from './regras'

const ORDEM: Record<string, string> = {
  cycles: 'month_number', guests: 'name', partnerships: 'name', funding: 'name',
  tasks: 'created_at', documents: 'title', deadlines: 'date', project_info: 'name',
}

export async function ler(tabela: string): Promise<Linha[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from(tabela).select('*').order(ORDEM[tabela]).order('id')
  if (error) throw new Error(`Não foi possível ler ${tabela}: ${error.message}`)
  return data
}
