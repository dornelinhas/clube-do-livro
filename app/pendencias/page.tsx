import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [linhas, ciclos, convidados, parcerias] = await Promise.all([ler('tasks'), ler('cycles'), ler('guests'), ler('partnerships')])
  return (
    <Moldura titulo="Pendências de e-mail" sub="O que enviar, esperar e decidir.">
      <Lista tipo="pendencias" linhas={linhas} ciclos={ciclos} convidados={convidados} parcerias={parcerias} />
    </Moldura>
  )
}
