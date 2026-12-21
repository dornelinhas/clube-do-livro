'use client'

export default function Erro({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="estreito">
      <div className="cartao">
        <h1>Algo não funcionou</h1>
        <p>Tente de novo. Se continuar, mande um print desta tela.</p>
        <p className="erro">{error.message}</p>
        <button className="btn" onClick={reset}>Tentar de novo</button>
      </div>
    </main>
  )
}
