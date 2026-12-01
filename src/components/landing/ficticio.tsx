/**
 * Dados e marcas FICTÍCIOS da landing. Nenhuma empresa aqui existe: os logos são desenhos
 * simples feitos para a vitrine, e as fotos são retratos de banco de imagens.
 */

export type MarcaFicticia =
  | 'valenca'
  | 'orion'
  | 'pampa'
  | 'nexo'
  | 'aurora'
  | 'vertice'
  | 'solaris'
  | 'bravo';

export const EMPRESAS: Record<MarcaFicticia, { nome: string; ramo: string }> = {
  valenca: { nome: 'Grupo Valença', ramo: 'Alimentos' },
  orion: { nome: 'Orion Metalúrgica', ramo: 'Metalurgia' },
  pampa: { nome: 'Pampa Logística', ramo: 'Transporte' },
  nexo: { nome: 'Nexo Farma', ramo: 'Farmacêutica' },
  aurora: { nome: 'Cerâmica Aurora', ramo: 'Revestimentos' },
  vertice: { nome: 'Vértice Autopeças', ramo: 'Automotivo' },
  solaris: { nome: 'Solaris Têxtil', ramo: 'Têxtil' },
  bravo: { nome: 'Bravo Bebidas', ramo: 'Bebidas' },
};

const FUNDO: Record<MarcaFicticia, string> = {
  valenca: '#f97316',
  orion: '#1e293b',
  pampa: '#facc15',
  nexo: '#0d9488',
  aurora: '#c2410c',
  vertice: '#dc2626',
  solaris: '#eab308',
  bravo: '#7c3aed',
};

function Desenho({ marca }: { marca: MarcaFicticia }) {
  switch (marca) {
    case 'valenca':
      return <path d="M12 30c0-10 8-18 20-18 0 12-8 20-18 20l-2-2Zm4-2 10-10" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />;
    case 'orion':
      return (
        <g fill="#fff">
          <circle cx="13" cy="26" r="3" />
          <circle cx="22" cy="20" r="3" />
          <circle cx="31" cy="14" r="3" />
          <circle cx="30" cy="30" r="1.8" opacity=".6" />
        </g>
      );
    case 'pampa':
      return <path d="M10 28h16l-6-6m6 6-6 6M28 16h6" stroke="#111" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case 'nexo':
      return <path d="M22 11v22M11 22h22" stroke="#fff" strokeWidth="5" strokeLinecap="round" />;
    case 'aurora':
      return (
        <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
          <path d="M10 29a12 12 0 0 1 24 0" />
          <path d="M16 29a6 6 0 0 1 12 0" />
          <path d="M8 33h28" />
        </g>
      );
    case 'vertice':
      return <path d="M22 10 34 33H10L22 10Z" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinejoin="round" />;
    case 'solaris':
      return (
        <g stroke="#111" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <circle cx="22" cy="22" r="6" fill="#111" />
          <path d="M22 9v4M22 31v4M9 22h4M31 22h4M13 13l3 3M28 28l3 3M31 13l-3 3M16 28l-3 3" />
        </g>
      );
    case 'bravo':
      return <path d="M9 25c4-6 8-6 13 0s9 6 13 0M9 18c4-6 8-6 13 0s9 6 13 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />;
  }
}

/** Logo fictício (quadrado arredondado). */
export function LogoFicticio({ marca, tamanho = 32, redondo = false }: { marca: MarcaFicticia; tamanho?: number; redondo?: boolean }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 44 44"
      role="img"
      aria-label={`Logo de ${EMPRESAS[marca].nome}`}
      style={{ flexShrink: 0, display: 'block', borderRadius: redondo ? '50%' : tamanho * 0.28 }}
    >
      <rect width="44" height="44" fill={FUNDO[marca]} />
      <Desenho marca={marca} />
    </svg>
  );
}

/** Pessoas fictícias. As fotos vêm de um banco de retratos genérico. */
export const PESSOAS = {
  marina: { nome: 'Marina Duarte', cargo: 'Gerente de Compras', foto: 'https://randomuser.me/api/portraits/women/44.jpg' },
  ricardo: { nome: 'Ricardo Lemos', cargo: 'Diretor Industrial', foto: 'https://randomuser.me/api/portraits/men/46.jpg' },
  ana: { nome: 'Ana Ribeiro', cargo: 'Coordenadora de Suprimentos', foto: 'https://randomuser.me/api/portraits/women/68.jpg' },
  paulo: { nome: 'Paulo Antunes', cargo: 'Gerente de Logística', foto: 'https://randomuser.me/api/portraits/men/32.jpg' },
  carla: { nome: 'Carla Menezes', cargo: 'Compradora Sênior', foto: 'https://randomuser.me/api/portraits/women/12.jpg' },
  thiago: { nome: 'Thiago Freitas', cargo: 'Sócio-diretor', foto: 'https://randomuser.me/api/portraits/men/75.jpg' },
  julia: { nome: 'Júlia Campos', cargo: 'Analista de Compras', foto: 'https://randomuser.me/api/portraits/women/90.jpg' },
  vendedor: { nome: 'Rafael Souza', cargo: 'Executivo de contas', foto: 'https://randomuser.me/api/portraits/men/22.jpg' },
} as const;

export type PessoaFicticia = keyof typeof PESSOAS;

/** Foto redonda de pessoa fictícia. */
export function Rosto({ pessoa, tamanho = 32, className }: { pessoa: PessoaFicticia; tamanho?: number; className?: string }) {
  const p = PESSOAS[pessoa];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.foto}
      alt={p.nome}
      width={tamanho}
      height={tamanho}
      loading="lazy"
      className={className}
      style={{ width: tamanho, height: tamanho, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, display: 'block', background: 'var(--sw-hover)' }}
    />
  );
}
