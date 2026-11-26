export interface PersonalConfig {
  readonly recipientName: string;
  readonly recipientNickname: string;
  readonly senderName: string;
  readonly startDate: string;
  readonly destination: string;
  readonly revealEyebrow: string;
  readonly revealParagraphs: readonly string[];
  readonly inviteQuestion: string;
  readonly dodgeFootnotes: readonly string[];
  readonly closingQuote: string;
  readonly approvalStampLabel: string;
  readonly projectTitle: string;
  readonly approvalStatus: string;
  readonly originLabel: string;
  readonly startPointLabel: string;
}

export const PERSONAL_CONFIG: PersonalConfig = {
  recipientName: 'Isabela',
  recipientNickname: 'Zamel',
  senderName: 'Bruno Vidotto',
  startDate: 'Início de Fevereiro',
  destination: 'Amsterdam, Países Baixos',
  revealEyebrow: 'NOTA PESSOAL · INÍCIO DE FEVEREIRO',
  revealParagraphs: [
    'Você já conhece a notícia dessa proposta para Amsterdam — e, durante oito salas, fomos caminhando entre as tintas de Van Gogh, as fachadas sobre a água e os tijolos que fazem de uma cidade estrangeira um lugar habitável.',
    'Mas toda arquitetura só ganha sentido quando tem quem chegue em casa no fim do dia. Eu não quero ir para Amsterdam só para trabalhar e mandar fotos dos canais: quero abrir a porta do nosso apartamento no início de fevereiro com você já do meu lado.',
    'Morar juntos lá — dividir o frio gentil da manhã, os cafés acesos às cinco da tarde, as bicicletas na ponte e a liberdade de não ter passagem de volta marcada.',
  ],
  inviteQuestion: 'Você aceita morar comigo em Amsterdam?',
  dodgeFootnotes: [
    'Essa empena não passou na vistoria do Grachtengordel.',
    'A Ponte Langlois já levantou — só falta você atravessar.',
    "A perspectiva d'O Quarto em Arles já tem o seu lado da cama.",
    'A Amendoeira de fevereiro já floresceu em Amsterdam.',
    'Erro de cálculo na planta da nossa casa nova.',
    'O gancho de içamento só ergue mudanças aprovadas para os dois.',
    'Não existe fuga possível sob o céu de Van Gogh.',
  ],
  closingQuote:
    'Você olha para cada cidade procurando onde a luz e as pessoas cabem juntas. O meu lugar favorito no mundo inteiro já é onde você estiver — e no início de fevereiro ele começa em Amsterdam.',
  approvalStampLabel: 'MUDANÇA APROVADA',
  projectTitle: 'AMSTERDAM · NOSSA CASA',
  approvalStatus: 'Nova vida aprovada por unanimidade',
  originLabel: 'BRASIL',
  startPointLabel: 'Museu Van Gogh · Grachtengordel',
};
