import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [linhas, ciclos] = await Promise.all([ler('funding'), ler('cycles')])
  return (
    <Moldura titulo="Financiamento e editais" sub="Frentes, prazos e próximos passos.">
      <Lista tipo="financiamento" linhas={linhas} ciclos={ciclos} />
    </Moldura>
  )
}
