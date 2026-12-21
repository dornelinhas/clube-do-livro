import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [linhas, ciclos] = await Promise.all([ler('guests'), ler('cycles')])
  return (
    <Moldura titulo="Convidados" sub="Organizados por mês. Toque em um nome para ver e editar tudo.">
      <Lista tipo="convidados" linhas={linhas} ciclos={ciclos} />
    </Moldura>
  )
}
