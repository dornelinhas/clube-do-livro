import { definirNovaSenha } from '../actions'

export default async function NovaSenha({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams
  return (
    <div className="login">
      <div className="login-arte">
        <img src="/logo.png" alt="Clube de leitura Nísia Floresta" />
      </div>
      <form action={definirNovaSenha}>
        <h1>Criar senha nova</h1>
        <p>Escolha uma senha com pelo menos 8 caracteres.</p>
        {erro === '1' && <p className="erro">As senhas não conferem ou são curtas demais. Tente de novo.</p>}
        {erro === '2' && <p className="erro">Não foi possível trocar a senha. Peça um link novo na tela de entrada.</p>}
        <label>
          Senha nova
          <input type="password" name="senha" autoComplete="new-password" minLength={8} required />
        </label>
        <label>
          Repita a senha nova
          <input type="password" name="confirmacao" autoComplete="new-password" minLength={8} required />
        </label>
        <button className="btn" type="submit">Salvar e entrar</button>
      </form>
    </div>
  )
}
