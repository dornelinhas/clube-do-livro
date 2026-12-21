import Lista from '@/components/Lista'
import Moldura from '@/components/Moldura'
import Resumo from '@/components/Resumo'
import { ler } from '@/lib/dados'

export default async function Pagina() {
  const [documentos, projeto, ciclos, convidados, parcerias, financiamento, pendencias] = await Promise.all(
    ['documents', 'project_info', 'cycles', 'guests', 'partnerships', 'funding', 'tasks'].map(ler),
  )
  return (
    <Moldura titulo="Documentos do projeto" sub="Links do projeto e resumo para o Drive.">
      <Resumo dados={{ projeto: projeto[0], ciclos, convidados, parcerias, financiamento, pendencias }} />
      <h2>Links</h2>
      <Lista tipo="documentos" linhas={documentos} />
      <h2>Dados e números do projeto</h2>
      <Lista tipo="projeto" linhas={projeto} compacta />
    </Moldura>
  )
}
