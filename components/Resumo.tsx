'use client'

import { useState } from 'react'
import { gerarResumo } from '@/lib/resumo'

export default function Resumo({ dados }: { dados: Parameters<typeof gerarResumo>[0] }) {
  const [texto, setTexto] = useState('')
  const [interno, setInterno] = useState(false)
  const [copiado, setCopiado] = useState(false)
  return (
    <div className="cartao">
      <h2>Resumo para o documento do Drive</h2>
      <label className="linha">
        <input type="checkbox" checked={interno} onChange={(e) => { setInterno(e.target.checked); setTexto('') }} />
        Incluir parcerias ainda em andamento (uso interno)
      </label>
      <div className="botoes">
        <button className="btn" onClick={() => { setTexto(gerarResumo(dados, interno)); setCopiado(false) }}>Gerar resumo</button>
        {texto && (
          <button className="btn leve" onClick={() => navigator.clipboard.writeText(texto).then(() => setCopiado(true))}>
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        )}
      </div>
      {texto && <textarea aria-label="Resumo gerado" rows={20} value={texto} onChange={(e) => { setTexto(e.target.value); setCopiado(false) }} />}
      <p>Leia antes de colar. O texto tem informações internas do projeto.</p>
    </div>
  )
}
