import type { Diferencial, Equipamento, FotoGaleria, Servico, Telefone } from '../types'

/**
 * TODO O CONTEÚDO DO SITE FICA AQUI.
 *
 * Origem das informações: perfil @weber_escavacoes no Instagram (bio, logo e posts).
 * Itens marcados com "REVISAR" são textos provisórios escritos a partir do que
 * aparece no perfil — confirmar com a empresa antes de publicar.
 */

const telefones: Telefone[] = [
  { rotulo: '(54) 99959-0088', numero: '5554999590088' },
  { rotulo: '(54) 99625-3711', numero: '5554996253711' },
]

export const empresa = {
  nome: 'Weber Escavações',
  responsavel: 'Ricardo Weber',
  cidade: 'Bento Gonçalves',
  uf: 'RS',
  telefones,
  /** REVISAR: confirmar qual dos dois números é o WhatsApp principal. */
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMBER || telefones[0].numero,
  email: import.meta.env.VITE_CONTACT_EMAIL || '',
  instagram: {
    usuario: 'weber_escavacoes',
    url: 'https://www.instagram.com/weber_escavacoes/',
  },
} as const

export const hero = {
  sobretitulo: 'Bento Gonçalves · RS',
  titulo: ['Terraplanagem', 'e escavações'],
  // REVISAR
  frase:
    'Máquinas próprias e trabalho direto com quem executa. Do preparo do terreno à abertura das fundações da sua obra.',
  foto: '/fotos/hero.jpg',
}

export const sobre = {
  // Confirmado na bio: "Empresa de terraplanagem situada em Bento Gonçalves no RS."
  // REVISAR: história da empresa (ano de fundação, trajetória) ainda não informada.
  paragrafos: [
    'A Weber Escavações é uma empresa de terraplanagem situada em Bento Gonçalves, no Rio Grande do Sul.',
    'Atuamos com escavadeiras hidráulicas e miniescavadeira em serviços de terraplanagem, escavação e abertura de fundações, com atendimento direto de Ricardo Weber.',
  ],
  foto: '/fotos/sobre.jpg',
}

/** Somente serviços que aparecem no perfil da empresa. */
export const servicos: Servico[] = [
  {
    id: 'terraplanagem',
    nome: 'Terraplanagem',
    descricao: 'Preparo do terreno para receber a obra, com corte, aterro e nivelamento.', // REVISAR
    foto: '/fotos/servico-terraplanagem.jpg',
    pontos: ['Corte e movimentação de terra', 'Nivelamento do terreno'],
  },
  {
    id: 'escavacao',
    nome: 'Escavações',
    descricao: 'Escavação com escavadeiras hidráulicas, em diferentes portes de obra.', // REVISAR
    foto: '/fotos/servico-escavacao.jpg',
    pontos: ['Escavadeiras hidráulicas', 'Miniescavadeira para locais de acesso restrito'],
  },
  {
    id: 'sapatas',
    nome: 'Sapatas e fundações',
    descricao: 'Abertura de sapatas para pavilhões e outras construções.', // post "Sapatas para Pavilhão"
    foto: '/fotos/servico-sapatas.jpg',
    pontos: ['Sapatas para pavilhão', 'Valas e fundações'],
  },
]

/** Somente equipamentos visíveis nas fotos do perfil. REVISAR: marcas/modelos e frota completa. */
export const equipamentos: Equipamento[] = [
  {
    id: 'escavadeira',
    nome: 'Escavadeiras hidráulicas',
    descricao: 'Escavadeiras de esteira para terraplanagem e escavações de maior volume.',
    foto: '/fotos/equip-escavadeira.jpg',
  },
  {
    id: 'miniescavadeira',
    nome: 'Miniescavadeira',
    descricao: 'Para sapatas, valas e serviços em espaços reduzidos.',
    foto: '/fotos/equip-miniescavadeira.jpg',
  },
]

export const galeria: FotoGaleria[] = Array.from({ length: 8 }, (_, i) => ({
  src: `/fotos/trabalho-${String(i + 1).padStart(2, '0')}.jpg`,
  alt: `Trabalho realizado pela Weber Escavações em Bento Gonçalves, foto ${i + 1}`,
}))

/** REVISAR: diferenciais escritos só a partir do que o perfil mostra. */
export const diferenciais: Diferencial[] = [
  {
    titulo: 'Máquinas de portes diferentes',
    texto: 'Escavadeiras hidráulicas e miniescavadeira, para escolher o equipamento certo para cada terreno.',
  },
  {
    titulo: 'Atendimento direto',
    texto: 'Você fala direto com Ricardo Weber por telefone ou WhatsApp, sem intermediários.',
  },
  {
    titulo: 'Empresa de Bento Gonçalves',
    texto: 'Sediada em Bento Gonçalves, RS, com trabalhos publicados no Instagram para você conferir.',
  },
]

export const navegacao = [
  { href: '#sobre', rotulo: 'Sobre' },
  { href: '#servicos', rotulo: 'Serviços' },
  { href: '#equipamentos', rotulo: 'Equipamentos' },
  { href: '#trabalhos', rotulo: 'Trabalhos' },
  { href: '#contato', rotulo: 'Contato' },
] as const
