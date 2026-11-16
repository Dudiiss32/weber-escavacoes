import { empresa } from '../config/site'

/** Monta o link wa.me com mensagem pré-preenchida (opcionalmente citando o serviço). */
export function linkWhatsApp(servico?: string, mensagemLivre?: string): string {
  const texto =
    mensagemLivre ??
    (servico
      ? `Olá! Vim pelo site e gostaria de um orçamento de ${servico.toLowerCase()}.`
      : 'Olá! Vim pelo site da Weber Escavações e gostaria de um orçamento.')
  return `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(texto)}`
}
