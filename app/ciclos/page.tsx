import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [ciclos, convidados] = await Promise.all([ler('cycles'), ler('guests')])
  return (
    <Moldura titulo="Ciclos de 2027">
      <Lista tipo="ciclos" linhas={ciclos} ciclos={ciclos} convidados={convidados} />
    </Moldura>
  )
}
