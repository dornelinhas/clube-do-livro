'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function entrar(formData: FormData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('senha') ?? ''),
  })
  if (error) redirect('/login?erro=1')
  redirect('/')
}

export async function sair() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function pedirRecuperacao(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  if (email) {
    const cabecalhos = await headers()
    const origem = cabecalhos.get('origin') ?? `https://${cabecalhos.get('host')}`
    const supabase = await createClient()
    // A resposta na tela é sempre a mesma, exista ou não esse e-mail.
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origem}/auth/confirmar` })
  }
  redirect('/login?recuperacao=enviada')
}

export async function definirNovaSenha(formData: FormData) {
  const senha = String(formData.get('senha') ?? '')
  const confirmacao = String(formData.get('confirmacao') ?? '')
  if (senha.length < 8 || senha !== confirmacao) redirect('/nova-senha?erro=1')
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password: senha })
  if (error) redirect('/nova-senha?erro=2')
  redirect('/?senha=alterada')
}
