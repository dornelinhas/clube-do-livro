import { entrar } from '../actions'

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams
  return (
    <div className="login">
      <div className="login-arte">
        <img src="/logo.png" alt="Clube de leitura Nísia Floresta" />
      </div>
      <form action={entrar}>
        <h1>Bem-vinda de volta</h1>
        <p>Administração do clube.</p>
        {erro && <p className="erro">Não foi possível entrar. Confira o e-mail e a senha.</p>}
        <label>
          E-mail
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Senha
          <input type="password" name="senha" autoComplete="current-password" required />
        </label>
        <button className="btn" type="submit">Entrar</button>
      </form>
    </div>
  )
}
