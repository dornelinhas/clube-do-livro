import { notFound } from 'next/navigation'
import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'
import { br } from '@/lib/regras'

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [ciclos, convidados, tarefas, parcerias] = await Promise.all([ler('cycles'), ler('guests'), ler('tasks'), ler('partnerships')])
  const ciclo = ciclos.find((c) => c.id === id)
  if (!ciclo) notFound()
  return (
    <Moldura titulo={`${ciclo.month_name}: ${ciclo.book_title}`} sub={`${ciclo.book_author} · Aula em ${br(ciclo.class_date)}. Toque em um nome para ver tudo.`}>
      <h2>Sobre o ciclo</h2>
      <Lista tipo="ciclos" linhas={[ciclo]} ciclos={ciclos} convidados={convidados} compacta />
      <h2>Convidados</h2>
      <Lista tipo="convidados" linhas={convidados.filter((g) => g.cycle_id === id)} ciclos={ciclos} padrao={{ cycle_id: id }} compacta />
      <h2>Pendências</h2>
      <Lista tipo="pendencias" linhas={tarefas.filter((t) => t.cycle_id === id)} ciclos={ciclos} convidados={convidados} parcerias={parcerias} padrao={{ cycle_id: id }} compacta />
    </Moldura>
  )
}
