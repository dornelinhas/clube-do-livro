import { notFound } from 'next/navigation'
import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [ciclos, convidados, tarefas] = await Promise.all([ler('cycles'), ler('guests'), ler('tasks')])
  const ciclo = ciclos.find((c) => c.id === id)
  if (!ciclo) notFound()
  return (
    <Moldura titulo={`Ciclo de ${ciclo.month_name}`}>
      <Lista tipo="ciclos" linhas={[ciclo]} ciclos={ciclos} convidados={convidados} compacta />
      <h2>Convidados</h2>
      <Lista tipo="convidados" linhas={convidados.filter((g) => g.cycle_id === id)} ciclos={ciclos} padrao={{ cycle_id: id }} compacta />
      <h2>Pendências</h2>
      <Lista tipo="pendencias" linhas={tarefas.filter((t) => t.cycle_id === id)} ciclos={ciclos} padrao={{ cycle_id: id }} compacta />
    </Moldura>
  )
}
