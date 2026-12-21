import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [linhas, ciclos] = await Promise.all([ler('partnerships'), ler('cycles')])
  return (
    <Moldura titulo="Parcerias" sub="Editoras e instituições.">
      <Lista tipo="parcerias" linhas={linhas} ciclos={ciclos} />
    </Moldura>
  )
}
