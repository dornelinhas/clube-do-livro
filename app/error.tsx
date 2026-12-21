'use client'

import { useEffect } from 'react'

export default function Erro({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <main className="estreito">
      <div className="cartao">
        <h1>Algo não funcionou</h1>
        <p>Não foi possível carregar esta parte do painel. Tente de novo em alguns instantes.</p>
        <button className="btn" onClick={reset}>Tentar de novo</button>
      </div>
    </main>
  )
}
