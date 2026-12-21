import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [linhas, ciclos] = await Promise.all([ler('tasks'), ler('cycles')])
  return (
    <Moldura titulo="Pendências de e-mail">
      <Lista tipo="pendencias" linhas={linhas} ciclos={ciclos} />
    </Moldura>
  )
}
