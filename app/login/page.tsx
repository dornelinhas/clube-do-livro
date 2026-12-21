import { entrar } from '../actions'

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams
  return (
    <main className="estreito">
      <img className="logo" src="/logo.png" alt="Clube de leitura Nísia Floresta" />
      <form className="cartao" action={entrar}>
        <h1>Entrar na administração</h1>
        {erro && <p className="erro">Não foi possível entrar. Confira o e-mail e a senha.</p>}
        <label>
          E-mail
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Senha
          <input type="password" name="senha" autoComplete="current-password" required />
        </label>
        <button type="submit">Entrar</button>
      </form>
    </main>
  )
}
