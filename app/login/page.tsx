import Link from 'next/link'
import { entrar, pedirRecuperacao } from '../actions'

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; esqueci?: string; recuperacao?: string }>
}) {
  const { erro, esqueci, recuperacao } = await searchParams
  return (
    <div className="login">
      <div className="login-arte">
        <img src="/logo.png" alt="Clube de leitura Nísia Floresta" />
      </div>
      {esqueci ? (
        <form action={pedirRecuperacao}>
          <h1>Recuperar a senha</h1>
          <p>Digite o e-mail de acesso. Se ele estiver cadastrado, você recebe um link para criar uma senha nova.</p>
          <label>
            E-mail
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <button className="btn" type="submit">Enviar o link</button>
          <p><Link href="/login">Voltar para entrar</Link></p>
        </form>
      ) : (
        <form action={entrar}>
          <h1>Bem-vinda de volta</h1>
          <p>Administração do clube.</p>
          {erro && <p className="erro">Não foi possível entrar. Confira o e-mail e a senha.</p>}
          {recuperacao && <p>Se esse e-mail estiver cadastrado, o link de recuperação já foi enviado. Confira também a caixa de spam.</p>}
          <label>
            E-mail
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Senha
            <input type="password" name="senha" autoComplete="current-password" required />
          </label>
          <button className="btn" type="submit">Entrar</button>
          <p><Link href="/login?esqueci=1">Esqueci minha senha</Link></p>
        </form>
      )}
    </div>
  )
}
