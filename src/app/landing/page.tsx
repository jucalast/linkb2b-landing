import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import LandingPage from '@/components/landing/LandingPage';
import { COOKIE_CELULAR, ehCelularNoServidor } from '@/utils/ehCelular';

export const metadata: Metadata = {
  title: 'LinkB2B · O CRM que trabalha para você',
  description:
    'O CRM que se preenche sozinho: registra cada conversa, mapeia os decisores de cada empresa e manda os follow-ups na hora certa.',
  // O Safari do iPhone virava o telefone fictício da vitrine num link azul sublinhado.
  formatDetection: { telephone: false, email: false, address: false },
};

/**
 * Landing pública. O middleware serve esta página em `/` para quem não está logado (e para o celular sempre).
 * No celular os botões levam a `/baixar-app` em vez de login/cadastro: user-agent ou o cookie que o navegador
 * grava quando a "versão para computador" esconde o celular (`components/layout/BloqueioCelular.tsx`).
 */
export default async function Page() {
  const celular = ehCelularNoServidor(
    (await headers()).get('user-agent'),
    (await cookies()).get(COOKIE_CELULAR)?.value,
  );
  return <LandingPage celular={celular} />;
}
