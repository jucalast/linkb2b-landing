/**
 * Celular: no navegador do celular o LinkB2B não abre — só a landing, `/baixar-app`, as páginas legais e o link
 * de redefinir senha. O resto (login, cadastro e o próprio sistema) vai para `/baixar-app` (middleware).
 *
 * Duas pistas, porque o user-agent sozinho não basta: com "versão para computador" o Safari do iPhone se
 * apresenta como Mac e o Chrome do Android como Linux de mesa. Por isso o navegador também se identifica
 * (`ehCelularNoNavegador`, tela de toque pequena) e grava o cookie `COOKIE_CELULAR`, que o servidor lê.
 * Tablet não conta: o lado menor da tela dele passa de 600px.
 */
const UA_CELULAR = /iPhone|iPod|Android.+Mobile|Windows Phone|webOS|BlackBerry|IEMobile|Opera Mini/i;

export const COOKIE_CELULAR = 'linkb2b_celular';

/** Pelo user-agent (servidor e navegador). */
export function ehCelular(userAgent: string | null | undefined): boolean {
  return !!userAgent && UA_CELULAR.test(userAgent);
}

/** User-agent OU cookie gravado pelo navegador (pega a "versão para computador"). */
export function ehCelularNoServidor(userAgent: string | null | undefined, cookieCelular: string | undefined): boolean {
  return ehCelular(userAgent) || cookieCelular === '1';
}

/**
 * No navegador: user-agent de celular ou tela de toque cujo lado menor tem menos de 600px. O tamanho da tela
 * (`screen`) não muda com a "versão para computador", só o user-agent e a largura da página.
 */
export function ehCelularNoNavegador(): boolean {
  if (typeof window === 'undefined') return false;
  if (ehCelular(navigator.userAgent)) return true;
  const toque = navigator.maxTouchPoints > 0 && window.matchMedia?.('(pointer: coarse)').matches;
  const menorLado = Math.min(window.screen.width, window.screen.height);
  return !!toque && menorLado > 0 && menorLado < 600;
}

/** Caminhos que o celular pode abrir no navegador. */
export function liberadoNoCelular(caminho: string): boolean {
  return (
    caminho === '/' ||
    ['/landing', '/baixar-app', '/privacidade', '/termos', '/exclusao-de-dados', '/redefinir-senha'].some((p) =>
      caminho.startsWith(p),
    )
  );
}
