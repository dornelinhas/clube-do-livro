import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [ciclos, convidados] = await Promise.all([ler('cycles'), ler('guests')])
  return (
    <Moldura titulo="Ciclos de 2027" sub="Dez livros, de março a dezembro. A cor mostra a situação de cada mês.">
      <Lista tipo="ciclos" linhas={ciclos} ciclos={ciclos} convidados={convidados} />
    </Moldura>
  )
}
