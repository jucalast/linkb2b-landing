import React from 'react';
import { EMPRESAS, PESSOAS } from './ficticio';
import styles from './Landing.module.css';

/** Mascote em pixel do Claude Code (13 × 7), desenhado em retângulos. */
const MASCOTE = [
  '...XXXXXXX...',
  '...X.XXX.X...',
  '...XXXXXXX...',
  'XXXXXXXXXXXXX',
  '...XXXXXXX...',
  '...X.X.X.X...',
  '...X.X.X.X...',
];

const Mascote: React.FC = () => (
  <svg viewBox="0 0 13 7" className={styles.ccMascote} shapeRendering="crispEdges" aria-hidden>
    {MASCOTE.flatMap((linha, y) =>
      linha.split('').map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
    )}
  </svg>
);

/**
 * Réplica do Claude Code no Windows Terminal com o MCP do LinkB2B conectado, igual à tela de verdade: abas,
 * cabeçalho com o mascote, mensagem do vendedor em faixa cinza, resumo das ferramentas em cinza, respostas com ●,
 * caixa de digitação e a barra de modo. Tudo em `em` sobre uma fonte que segue a largura (container query).
 * Na página, a janela sobe mais devagar que o texto (paralaxe por `--p`) e passa por trás dele.
 * Empresa e pessoa são as fictícias da landing (aviso no rodapé).
 */
export const TerminalMcp: React.FC = () => {
  const empresa = EMPRESAS.orion.nome;
  const primeiro = PESSOAS.marina.nome.split(' ')[0];

  return (
    <figure className={styles.cc} aria-label={`Claude Code usando o LinkB2B: lê as tarefas do dia e o histórico da ${empresa} e envia o e-mail aprovado`}>
      <div className={styles.ccJanela} aria-hidden>
        <div className={styles.ccAbas}>
          <span className={`${styles.ccAba} ${styles.ccAbaAtiva}`}>
            <i className={styles.ccAbaIcone}>✻</i> Prospecção de hoje <b>×</b>
          </span>
          <span className={styles.ccAba}>
            <i className={styles.ccAbaIcone}>✻</i> Follow-ups da semana
          </span>
          <span className={styles.ccMais}>+</span>
          <span className={styles.ccJanelaBotoes}>
            <span>—</span>
            <span>▢</span>
            <span>✕</span>
          </span>
        </div>

        <div className={styles.ccTela}>
          <div className={styles.ccCabecalho}>
            <Mascote />
            <div>
              <p>
                <strong>Claude Code</strong> <span className={styles.ccApagado}>v2.1.327</span>
              </p>
              <p className={styles.ccApagado}>Opus 5.5 · Claude Pro</p>
              <p className={styles.ccApagado}>~\Documentos\vendas</p>
            </div>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 0 } as React.CSSProperties}>
            <p className={styles.ccVoce}>
              <span>❯</span> o que dá pra fazer hoje que não é ligação?
            </p>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 1 } as React.CSSProperties}>
            <p className={styles.ccResumo}>Called linkb2b 3 times · tarefas_abertas, historico_do_negocio, conversa_whatsapp</p>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 2 } as React.CSSProperties}>
            <p className={styles.ccClaude}>
              <span>●</span>
              <span>
                Hoje há 18 tarefas que não são ligação. A mais quente: a {primeiro}, da {empresa}, viu a apresentação no
                dia 04 e não respondeu. Escrevi um e-mail curto pedindo as medidas da caixa. Mando?
              </span>
            </p>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 3 } as React.CSSProperties}>
            <p className={styles.ccVoce}>
              <span>❯</span> manda
            </p>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 4 } as React.CSSProperties}>
            <p className={styles.ccResumo}>Called linkb2b · enviar_email</p>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 5 } as React.CSSProperties}>
            <p className={styles.ccClaude}>
              <span>●</span>
              <span>
                Enviado para a {primeiro}, com a apresentação e a sua assinatura. Gravei uma nota no negócio da {empresa}.
              </span>
            </p>
          </div>

          <div className={styles.ccLinha} style={{ '--i': 6 } as React.CSSProperties}>
            <p className={styles.ccApagado}>✻ Cogitated for 12s · done 9:23</p>
          </div>

          <div className={styles.ccEntrada}>
            <span>❯</span>
            <i />
          </div>
          <p className={styles.ccModo}>
            ⏵⏵ auto mode on <span className={styles.ccApagado}>(shift+tab to cycle)</span>
          </p>
        </div>
      </div>
    </figure>
  );
};
