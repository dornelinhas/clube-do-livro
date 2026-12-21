import { CONFIRMADOS, ESPERANDO, br, cabeFollowUp, hoje, type Linha } from './regras'

export type Campo = {
  k: string
  r: string
  t?: 'texto' | 'longo' | 'data' | 'simnao' | 'numero' | 'opcoes' | 'link' | 'ciclo' | 'convidado' | 'parceria'
  o?: string[]
  obrigatorio?: boolean
  ajuda?: string
}
export type Acao = { r: string; quando: (l: Linha) => boolean; muda: (l: Linha) => Linha }
export type Entidade = {
  tabela: string
  nome: string
  campos: Campo[]
  titulo: (l: Linha) => string
  resumo: (l: Linha, ciclo?: string) => (string | false | null | undefined)[]
  status?: { k: string; o: string[] }
  acoes?: Acao[]
  csv?: boolean
  fixo?: boolean
  linha?: (l: Linha, ciclo?: string) => (string | false | null | undefined)[]
  abas?: { r: string; f: (l: Linha) => boolean }[]
}

const doc: Campo = { k: 'document_url', r: 'Link de documento', t: 'link' }
const obs: Campo = { k: 'notes', r: 'Observação', t: 'longo' }

export const STATUS_CONVIDADO = [
  'Confirmado', 'Confirmada', 'Interesse confirmado', 'Aguardando resposta', 'Aguardando encaminhamento',
  'Em conversa', 'Em contato pela agência', 'Em avaliação de agenda', 'Em avaliação de agenda e cachê',
  'Reservado em standby', 'Em espera sem resposta', 'Recusou', 'Indisponível', 'Encerrado',
  'Encerrado sem responder', 'Texto pronto sem canal confirmado', 'Sem canal confirmado',
]
const GRUPOS = [
  'aceita', 'apoio confirmado', 'em conversa', 'aguardando retorno', 'resposta pronta aguardando envio',
  'decisão pendente', 'encerrada sem responder', 'canal a confirmar',
]
export const TIPOS_TAREFA: Record<string, string> = {
  resposta_pronta: 'Resposta pronta para eu enviar',
  aguardando_retorno: 'Aguardando retorno',
  follow_up: 'Follow-up a fazer',
  decisao_pendente: 'Decisão minha',
}

export const ENTIDADES: Record<string, Entidade> = {
  ciclos: {
    tabela: 'cycles',
    nome: 'ciclo',
    titulo: (c) => `${c.month_name}: ${c.book_title}`,
    resumo: (c) => [
      `${c.book_author}${c.publisher ? ' · ' + c.publisher : ''}`,
      `Guia ${br(c.guide_date)} · Debate ${br(c.debate_date)} · Aula ${br(c.class_date)}${c.class_time ? ', ' + c.class_time : ''}`,
      c.format, c.notes,
    ],
    status: { k: 'status', o: ['Sem confirmação', 'Interesse confirmado', 'Fechado', 'Lugar e data confirmados, convidado em standby'] },
    campos: [
      { k: 'month_number', r: 'Número do mês', t: 'numero', obrigatorio: true },
      { k: 'month_name', r: 'Mês', obrigatorio: true },
      { k: 'book_title', r: 'Livro', obrigatorio: true },
      { k: 'book_author', r: 'Autor ou autora', obrigatorio: true },
      { k: 'publisher', r: 'Editora' },
      { k: 'guide_date', r: 'Data do guia', t: 'data' },
      { k: 'debate_date', r: 'Data do debate', t: 'data' },
      { k: 'class_date', r: 'Data da aula', t: 'data' },
      { k: 'class_time', r: 'Horário da aula' },
      { k: 'format', r: 'Formato' },
      { k: 'status', r: 'Status' },
      obs, doc,
    ],
  },
  convidados: {
    linha: (g) => [g.institution, g.next_action],
    abas: [
      { r: 'Todos', f: () => true },
      { r: 'Confirmados e interesse', f: (g) => CONFIRMADOS.includes(g.status) || g.status === 'Interesse confirmado' },
      { r: 'Aguardando', f: (g) => ESPERANDO.includes(g.status) },
      { r: 'Fora ou em pausa', f: (g) => !CONFIRMADOS.includes(g.status) && g.status !== 'Interesse confirmado' && !ESPERANDO.includes(g.status) },
    ],
    tabela: 'guests',
    nome: 'convidado',
    csv: true,
    titulo: (g) => g.name,
    resumo: (g, ciclo) => [
      [ciclo, g.institution].filter(Boolean).join(' · '),
      g.email || 'Sem e-mail verificado',
      g.relation_to_book,
      [g.invite_sent_at && `Convite ${br(g.invite_sent_at)}`, g.follow_up_sent_at && `Follow-up ${br(g.follow_up_sent_at)}`, g.replied_at && `Resposta ${br(g.replied_at)}`].filter(Boolean).join(' · '),
      `Mini bio: ${g.mini_bio_received ? 'recebida' : 'não'} · Foto: ${g.photo_received ? 'recebida' : 'não'}`,
      g.next_action && `Próxima ação: ${g.next_action}`,
      g.notes,
      cabeFollowUp(g) && 'Cabe follow-up: responda na conversa original do e-mail.',
    ],
    status: { k: 'status', o: STATUS_CONVIDADO },
    acoes: [
      { r: 'Registrar follow-up hoje', quando: cabeFollowUp, muda: () => ({ follow_up_sent_at: hoje() }) },
      { r: 'Registrar resposta hoje', quando: (g) => !g.replied_at && !g.contact_alert && !!g.invite_sent_at, muda: () => ({ replied_at: hoje() }) },
    ],
    campos: [
      { k: 'name', r: 'Nome', obrigatorio: true },
      { k: 'cycle_id', r: 'Ciclo', t: 'ciclo' },
      { k: 'institution', r: 'Instituição ou vínculo' },
      { k: 'email', r: 'E-mail', ajuda: 'Só e-mail institucional ou público. Deixe vazio se não houver.' },
      { k: 'relation_to_book', r: 'Relação com o livro', t: 'longo' },
      { k: 'status', r: 'Status', t: 'opcoes', o: STATUS_CONVIDADO, obrigatorio: true },
      { k: 'invite_sent_at', r: 'Data do convite', t: 'data' },
      { k: 'follow_up_sent_at', r: 'Data do follow-up', t: 'data' },
      { k: 'replied_at', r: 'Data da resposta', t: 'data' },
      { k: 'mini_bio_received', r: 'Mini bio recebida', t: 'simnao' },
      { k: 'photo_received', r: 'Foto recebida', t: 'simnao' },
      { k: 'next_action', r: 'Próxima ação', t: 'longo' },
      obs,
      { k: 'contact_alert', r: 'Alerta de contato', ajuda: 'Se preenchido, a plataforma não sugere responder nem fazer follow-up.' },
      doc,
    ],
  },
  parcerias: {
    linha: (p) => [p.status, p.next_action],
    abas: [
      { r: 'Todas', f: () => true },
      { r: 'Ativas', f: (p) => p.is_active },
      { r: 'Depende de mim', f: (p) => ['resposta pronta aguardando envio', 'decisão pendente'].includes(p.status_group) },
      { r: 'Em andamento', f: (p) => ['aguardando retorno', 'em conversa', 'canal a confirmar'].includes(p.status_group) },
      { r: 'Encerradas', f: (p) => p.status_group === 'encerrada sem responder' },
    ],
    tabela: 'partnerships',
    nome: 'parceria',
    csv: true,
    titulo: (p) => p.name,
    resumo: (p) => [
      [p.contact_name, p.email].filter(Boolean).join(' · '),
      p.offer && `Oferece: ${p.offer}`,
      `Situação: ${p.status}`,
      p.missing && `Falta: ${p.missing}`,
      p.next_action && `Próxima ação: ${p.next_action}`,
      p.notes,
    ],
    status: { k: 'status_group', o: GRUPOS },
    campos: [
      { k: 'name', r: 'Nome', obrigatorio: true },
      { k: 'contact_name', r: 'Pessoa de contato' },
      { k: 'email', r: 'E-mail', ajuda: 'Deixe vazio se não houver e-mail verificado.' },
      { k: 'offer', r: 'O que oferece', t: 'longo' },
      { k: 'status', r: 'Situação em detalhe', obrigatorio: true },
      { k: 'status_group', r: 'Status', t: 'opcoes', o: GRUPOS, obrigatorio: true },
      { k: 'is_active', r: 'Parceria ativa', t: 'simnao' },
      { k: 'missing', r: 'O que falta resolver', t: 'longo' },
      { k: 'next_action', r: 'Próxima ação', t: 'longo' },
      obs,
      { k: 'contact_alert', r: 'Alerta de contato' },
      doc,
    ],
  },
  financiamento: {
    linha: (f) => [f.deadline && `Prazo ${br(f.deadline)}`, f.possible_amount, f.next_step],
    tabela: 'funding',
    nome: 'frente de financiamento',
    titulo: (f) => f.name,
    resumo: (f) => [
      f.kind,
      f.possible_amount && `Valor: ${f.possible_amount}`,
      f.deadline && `Prazo: ${br(f.deadline)}`,
      f.next_step && `Próximo passo: ${f.next_step}`,
      f.notes,
    ],
    status: {
      k: 'status',
      o: [
        'Ativa, sem divulgação', 'Rascunho pronto, referência pendente', 'Estudado como coletivo, decisão em janeiro',
        'Decisão em janeiro', 'Acompanhar em janeiro e fevereiro', 'Aguardando abertura', 'Preparando candidatura',
        'Em análise', 'Não feitos', 'Em andamento', 'Enviado', 'Aprovado', 'Não aprovado',
        'Não tentar nesta edição', 'Encerrado',
      ],
    },
    campos: [
      { k: 'name', r: 'Nome', obrigatorio: true },
      { k: 'kind', r: 'Tipo' },
      { k: 'possible_amount', r: 'Valor possível' },
      { k: 'deadline', r: 'Prazo', t: 'data' },
      { k: 'status', r: 'Status' },
      { k: 'next_step', r: 'Próximo passo', t: 'longo' },
      obs, doc,
    ],
  },
  pendencias: {
    linha: (t) => [t.person_or_org, t.suggestion],
    tabela: 'tasks',
    nome: 'pendência',
    csv: true,
    titulo: (t) => t.title,
    resumo: (t, ciclo) => [
      [TIPOS_TAREFA[t.kind], t.person_or_org, ciclo].filter(Boolean).join(' · '),
      t.subject && `Assunto: ${t.subject}`,
      t.status,
      t.suggestion && `Sugestão: ${t.suggestion}`,
      t.draft_location && `Texto pronto em: ${t.draft_location}`,
      t.due_date && `Prazo: ${br(t.due_date)}`,
      t.sent_at && `Enviada em ${br(t.sent_at)}`,
      t.resolved_at && `Resolvida em ${br(t.resolved_at)}`,
      t.notes,
    ],
    acoes: [
      { r: 'Marcar como enviada', quando: (t) => !t.sent_at && !t.resolved_at && ['resposta_pronta', 'follow_up'].includes(t.kind), muda: () => ({ sent_at: hoje(), status: 'Enviada' }) },
      { r: 'Marcar como resolvida', quando: (t) => !t.sent_at && !t.resolved_at, muda: () => ({ resolved_at: hoje(), status: 'Resolvida' }) },
      { r: 'Reabrir', quando: (t) => !!(t.sent_at || t.resolved_at), muda: () => ({ sent_at: null, resolved_at: null, status: 'Reaberta' }) },
    ],
    campos: [
      { k: 'kind', r: 'Grupo', t: 'opcoes', o: Object.keys(TIPOS_TAREFA), obrigatorio: true },
      { k: 'title', r: 'Título', obrigatorio: true },
      { k: 'person_or_org', r: 'Pessoa ou instituição' },
      { k: 'subject', r: 'Assunto' },
      { k: 'status', r: 'Situação' },
      { k: 'suggestion', r: 'Sugestão registrada', t: 'longo' },
      { k: 'draft_location', r: 'Onde está o texto pronto' },
      { k: 'cycle_id', r: 'Ciclo', t: 'ciclo' },
      { k: 'guest_id', r: 'Convidado ligado', t: 'convidado', ajuda: 'Se ligar, marcar como enviada atualiza a próxima ação do convidado.' },
      { k: 'partnership_id', r: 'Parceria ligada', t: 'parceria', ajuda: 'Se ligar, marcar como enviada atualiza a próxima ação da parceria.' },
      { k: 'due_date', r: 'Prazo', t: 'data' },
      { k: 'sent_at', r: 'Data de envio', t: 'data' },
      { k: 'resolved_at', r: 'Data de resolução', t: 'data' },
      obs, doc,
    ],
  },
  prazos: {
    linha: (p) => [p.time, p.kind, p.notes],
    tabela: 'deadlines',
    nome: 'prazo',
    csv: true,
    titulo: (p) => p.title,
    resumo: (p) => [
      [p.date ? br(p.date) : 'Sem data definida', p.time, p.kind].filter(Boolean).join(' · '),
      p.notes,
    ],
    status: { k: 'status', o: ['Pendente', 'Confirmada', 'Decisão pendente', 'A fazer', 'Não feitos', 'Feito'] },
    campos: [
      { k: 'title', r: 'Título', obrigatorio: true },
      { k: 'date', r: 'Data', t: 'data' },
      { k: 'time', r: 'Hora' },
      { k: 'kind', r: 'Tipo' },
      { k: 'status', r: 'Status' },
      obs, doc,
    ],
  },
  documentos: {
    linha: (d) => [d.notes],
    tabela: 'documents',
    nome: 'documento',
    titulo: (d) => d.title,
    resumo: (d) => [d.kind, d.notes],
    campos: [
      { k: 'title', r: 'Título', obrigatorio: true },
      { k: 'url', r: 'Link', t: 'link', obrigatorio: true },
      { k: 'kind', r: 'Tipo' },
      obs,
    ],
  },
  projeto: {
    linha: (p) => [`${p.emails_sent} e-mails enviados`, `${p.invites_tracked} convites em acompanhamento`],
    tabela: 'project_info',
    nome: 'dados do projeto',
    fixo: true,
    titulo: (p) => p.name,
    resumo: (p) => [
      p.description,
      `E-mails enviados: ${p.emails_sent} (número manual)`,
      `Convites em acompanhamento: ${p.invites_tracked} (número manual)`,
      `Rascunhos no Gmail: ${p.gmail_drafts} (número manual)`,
      p.updated_at && `Números atualizados em ${br(String(p.updated_at).slice(0, 10))}`,
    ],
    campos: [
      { k: 'name', r: 'Nome', obrigatorio: true },
      { k: 'description', r: 'Descrição', t: 'longo' },
      { k: 'emails_sent', r: 'E-mails enviados', t: 'numero' },
      { k: 'invites_tracked', r: 'Convites em acompanhamento', t: 'numero' },
      { k: 'gmail_drafts', r: 'Rascunhos no Gmail', t: 'numero' },
    ],
  },
}
