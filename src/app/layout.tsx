import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LinkB2B · O CRM que trabalha para você',
  description: 'CRM com IA para vendas B2B: preenche o CRM, mapeia quem decide e manda os follow-ups por você.',
  icons: { icon: '/logo.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br">
      <head>
        <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/sf-pro-display" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Symbols:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" />
      </head>
      <body>
        <div style={{ height: '100vh', overflow: 'hidden', position: 'relative' }}>{children}</div>
      </body>
    </html>
  );
}
