import Link from 'next/link';

/**
 * Esta é uma vitrine: o produto é comercial e o aplicativo não fica aberto aqui.
 * Os botões da landing (Entrar, Criar conta, Baixar o app, Termos...) levam a esta página.
 */
export default function DemonstracaoSobContato() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        background: '#0b0b10',
        color: '#e8e8f0',
        fontFamily: 'var(--font-primary, system-ui, sans-serif)',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <h1 style={{ fontSize: 28, margin: '0 0 12px' }}>Demonstração sob contato</h1>
        <p style={{ opacity: 0.8, lineHeight: 1.6, margin: '0 0 24px' }}>
          O LinkB2B é um produto comercial. Para ver o sistema funcionando ou conversar sobre contratação,
          fale com o autor.
        </p>
        <p style={{ margin: '0 0 24px' }}>
          <a href="mailto:joaoluccas637@gmail.com" style={{ color: '#a78bfa' }}>
            joaoluccas637@gmail.com
          </a>
        </p>
        <Link href="/" style={{ color: '#a78bfa' }}>
          Voltar
        </Link>
      </div>
    </main>
  );
}
