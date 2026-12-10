export const COMPANY = {
  brand: 'SeS',
  fullName: 'SeS Expresso e Transporte Limitada',
  legalName: 'SES Expresso e Transporte LTDA',
  shortTag: 'SeS EXPRESS',
  cnpj: '46.837.620/0001-80',
  email: 'contato@sesexpresso.com.br',
  city: 'Rio de Janeiro',
  addressHint: 'Rua do Feijão, 800 • Rio de Janeiro',
  headlineTop: 'SUA CARGA EM MOVIMENTO',
  headlineBottom: 'SEU NEGÓCIO EM EVOLUÇÃO',
  pillarsLine: 'TRANSPORTE • DISTRIBUIÇÃO • LOGÍSTICA',
  footerLine: 'TRANSPORTE DIRETO • CARGA DEDICADA • FRACIONADO • DISTRIBUIÇÃO',
  logoSrc: '/assets/ses-logo.jpg',
  basePhotoSrc: '/assets/base-rj.jpg',
  truckRefSrc: '/assets/truck-ref.jpg',
};

export const ABOUT = {
  eyebrow: 'QUEM SOMOS',
  title: 'Logística que conecta negócios',
  paragraphs: [
    'A SES Expresso e Transporte LTDA é uma empresa de transporte e logística que oferece soluções personalizadas para empresas que buscam agilidade, segurança, flexibilidade e eficiência em suas operações.',
    'Nosso trabalho vai além de transportar uma carga. Planejamos, movimentamos e distribuímos, buscando garantir que cada mercadoria chegue ao seu destino com segurança e dentro do prazo estabelecido.',
  ],
  pillars: [
    {
      id: 'seguranca',
      title: 'SEGURANÇA',
      description: 'Responsabilidade em todas as etapas da operação.',
      metric: '100%',
      metricLabel: 'Rastreio & Cuidado',
    },
    {
      id: 'agilidade',
      title: 'AGILIDADE',
      description: 'Soluções diretas e eficientes de acordo com a necessidade.',
      metric: 'Direto',
      metricLabel: 'Fluxo Otimizado',
    },
    {
      id: 'eficiencia',
      title: 'EFICIÊNCIA',
      description: 'Planejamento e organização para otimizar cada operação.',
      metric: 'RJ Hub',
      metricLabel: 'Roteirização Ágil',
    },
    {
      id: 'compromisso',
      title: 'COMPROMISSO',
      description: 'Relacionamento próximo e foco no cumprimento do combinado.',
      metric: 'Prazo',
      metricLabel: 'Entrega Garantida',
    },
  ],
};

export const SERVICES = [
  {
    id: 'direto',
    code: '01',
    title: 'TRANSPORTE DIRETO',
    subtitle: 'Ponto a ponto sem escalas',
    description:
      'Da coleta ao cliente, sem necessidade de passar pela nossa base operacional.',
    highlights: ['Menos manuseio', 'Agilidade máxima', 'Coleta → Entrega direta'],
    accent: '#D99B26',
    sceneType: 'direto',
  },
  {
    id: 'dedicada',
    code: '02',
    title: 'CARGA DEDICADA',
    subtitle: 'Veículo exclusivo para sua operação',
    description:
      'Veículo destinado à operação, com mais controle, agilidade e previsibilidade.',
    highlights: ['Veículo exclusivo', 'Previsibilidade total', 'Alto controle operacional'],
    accent: '#3B82F6',
    sceneType: 'dedicada',
  },
  {
    id: 'fracionado',
    code: '03',
    title: 'TRANSPORTE FRACIONADO',
    subtitle: 'Triagem, consolidação e roteirização',
    description:
      'Recebimento, triagem, roteirização e distribuição de diferentes cargas.',
    highlights: ['Triagem na Base RJ', 'Custo-benefício', 'Roteirização inteligente'],
    accent: '#5AA5E6',
    sceneType: 'fracionado',
  },
  {
    id: 'regional',
    code: '04',
    title: 'DISTRIBUIÇÃO REGIONAL',
    subtitle: 'Capilaridade entre municípios e regiões',
    description:
      'Entregas para diferentes municípios e regiões conforme o planejamento.',
    highlights: ['Múltiplos municípios', 'Frota versátil', 'Planejamento contínuo'],
    accent: '#10B981',
    sceneType: 'regional',
  },
];

export const SERVICES_NOTE =
  'A modalidade de transporte é definida conforme origem, destino, volume, prazo e características da carga.';

export const WORKFLOWS = {
  direta: {
    id: 'direta',
    badge: 'OPERAÇÃO DIRETA',
    summary:
      'Ideal para cargas que exigem agilidade, exclusividade ou menor número de etapas.',
    steps: [
      {
        id: 'coleta',
        number: '01',
        label: 'COLETA',
        detail: 'Retirada programada com empilhadeira e carregamento seguro no ponto de origem.',
      },
      {
        id: 'transporte',
        number: '02',
        label: 'TRANSPORTE',
        detail: 'Deslocamento expresso direto em rodovia, sem paradas intermediárias na base.',
      },
      {
        id: 'cliente',
        number: '03',
        label: 'CLIENTE',
        detail: 'Descarga rápida e conferida diretamente no destino final do cliente.',
      },
    ],
  },
  fracionada: {
    id: 'fracionada',
    badge: 'OPERAÇÃO FRACIONADA',
    summary:
      'Nossa estrutura permite receber, organizar e direcionar cargas fracionadas para diferentes destinos, com planejamento da distribuição.',
    steps: [
      {
        id: 'coleta',
        number: '01',
        label: 'COLETA',
        detail: 'Coleta das mercadorias fracionadas nos pontos de origem dos parceiros.',
      },
      {
        id: 'base',
        number: '02',
        label: 'BASE RJ',
        detail: 'Recebimento na Base Operacional do Rio de Janeiro com docas dedicadas.',
      },
      {
        id: 'triagem',
        number: '03',
        label: 'TRIAGEM',
        detail: 'Separação organizada e conferência por lote, região e volume.',
      },
      {
        id: 'roteirizacao',
        number: '04',
        label: 'ROTEIRIZAÇÃO',
        detail: 'Planejamento inteligente de rotas para otimizar tempo e entregas.',
      },
      {
        id: 'distribuicao',
        number: '05',
        label: 'DISTRIBUIÇÃO',
        detail: 'Expedição coordenada em frota adequada a cada perfil de carga e rota.',
      },
      {
        id: 'cliente',
        number: '06',
        label: 'CLIENTE',
        detail: 'Entrega pontual e segura em cada destinatário programado.',
      },
    ],
  },
};

export const BASE_RJ = {
  eyebrow: 'BASE OPERACIONAL',
  title: 'Rio de Janeiro',
  paragraphs: [
    'A SES Expresso possui base operacional no Rio de Janeiro, onde recebemos, organizamos e direcionamos as cargas destinadas à distribuição.',
    'Na base, realizamos a triagem, separação e roteirização das cargas fracionadas, preparando cada operação para os respectivos destinos.',
    'Essa estrutura permite maior controle sobre a movimentação das mercadorias e mais eficiência na distribuição.',
  ],
};

export const LOGISTICS_SOLUTIONS = {
  eyebrow: 'SOLUÇÕES LOGÍSTICAS',
  title: 'Operações personalizadas para cada cliente',
  note: 'Avaliamos cada operação individualmente, considerando origem, destino, volume, características da carga, prazo e necessidade do veículo.',
  items: [
    'Transferência de cargas',
    'Transporte direto',
    'Cargas dedicadas',
    'Transporte fracionado',
    'Distribuição regional',
    'Coletas programadas',
    'Entregas em múltiplos destinos',
    'Operações personalizadas',
  ],
};

export const DIFFERENTIALS = {
  eyebrow: 'NOSSOS DIFERENCIAIS',
  title: 'Uma operação pensada para o seu negócio',
  items: [
    {
      title: 'FLEXIBILIDADE',
      description: 'Soluções adaptadas à necessidade de cada cliente.',
    },
    {
      title: 'AGILIDADE',
      description: 'Operações diretas e dedicadas para cargas que exigem rapidez.',
    },
    {
      title: 'ESTRUTURA',
      description: 'Base operacional no Rio de Janeiro para recebimento e distribuição.',
    },
    {
      title: 'EFICIÊNCIA',
      description: 'Planejamento de rotas e organização das entregas.',
    },
    {
      title: 'CONTROLE',
      description: 'Acompanhamento das etapas do processo logístico.',
    },
    {
      title: 'COMPROMISSO',
      description: 'Responsabilidade com a carga, os prazos e o cliente.',
    },
  ],
};

export const PARTNERSHIP = {
  eyebrow: 'MAIS DO QUE TRANSPORTE',
  title: 'Construindo parcerias de longo prazo',
  paragraphs: [
    'Na SES Expresso, entendemos que logística é parte fundamental do negócio de nossos clientes.',
    'Por isso, buscamos oferecer uma operação confiável, eficiente e adequada à realidade de cada empresa, contribuindo para que seus processos de transporte e distribuição funcionem de forma organizada.',
    'Nosso objetivo é construir relações de longo prazo, com atendimento próximo e soluções que acompanhem as necessidades de cada operação.',
  ],
};

export const CLIENTS = {
  eyebrow: 'CLIENTES E PARCERIAS',
  title: 'EMPRESAS QUE CONFIAM NA SES',
  subtitle: 'Parcerias que movimentam negócios',
  description:
    'Atuamos com empresas de diferentes segmentos, oferecendo soluções de transporte e distribuição com segurança, agilidade e compromisso.',
  list: [
    {
      name: 'Di Santinni',
      company: 'P.K.K. CALÇADOS LTDA.',
      segment: 'Calçados e acessórios',
      logo: '/assets/partner-disantinni.png',
    },
    {
      name: 'Target',
      company: 'TARGET DISTRIBUIDORA DE COSMÉTICOS LTDA.',
      segment: 'Cosméticos, higiene pessoal e cuidados infantis',
      logo: '/assets/partner-target.png',
    },
    {
      name: 'Ferreira Almeida',
      company: 'FERREIRA E ALMEIDA',
      segment: 'Distribuição de produtos diversos',
      logo: '/assets/partner-ferreira.png',
    },
    {
      name: 'Copomais',
      company: 'COPOMAIS',
      segment: 'Embalagens e descartáveis',
      logo: '/assets/partner-copomais.png',
    },
  ],
};

export const CONTACTS = {
  eyebrow: 'CONTATOS COMERCIAIS',
  headline: 'SES EXPRESSO – MOVENDO CARGAS',
  subheadline: 'CONECTANDO NEGÓCIOS',
  title: 'A solução certa para cada carga',
  description:
    'Entre em contato conosco e solicite uma cotação. Nossa equipe está preparada para desenvolver a melhor solução logística para a sua necessidade.',
  consultants: [
    {
      name: 'Sérgio Alves',
      phoneDisplay: '(21) 99344-5901',
      whatsappNumber: '5521993445901',
      role: 'Consultor Comercial',
    },
    {
      name: 'Marcus Costa',
      phoneDisplay: '(21) 96406-7398',
      whatsappNumber: '5521964067398',
      role: 'Consultor Comercial',
    },
    {
      name: 'Vinicius Pacienza',
      phoneDisplay: '(21) 96498-9306',
      whatsappNumber: '5521964989306',
      role: 'Consultor Comercial',
    },
  ],
};
