import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Recebe o link de recuperação de senha enviado pelo Supabase.
export async function GET(request: NextRequest) {
  const codigo = request.nextUrl.searchParams.get('code')
  const destino = request.nextUrl.clone()
  destino.search = ''
  if (codigo) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(codigo)
    if (!error) {
      destino.pathname = '/nova-senha'
      return NextResponse.redirect(destino)
    }
  }
  destino.pathname = '/login'
  destino.search = '?recuperacao=expirada'
  return NextResponse.redirect(destino)
}
