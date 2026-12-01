'use client';

import { useEffect, useState } from 'react';
import { Mail, Phone, Sparkles } from 'lucide-react';
import { LogoFicticio, Rosto, type PessoaFicticia } from './ficticio';
import s from './DeckIntegracoes.module.css';

/**
 * Painel animado das integrações: uma grade de linhas finas (com pontos nos cruzamentos) onde
 * fotos, logos, etiquetas e cartões vão aparecendo célula a célula, e a cada cena o conteúdo troca.
 * Sem fundo próprio: só a grade sobre a página, com as superfícies e cores do sistema.
 * Inspirado no herói da Lusha, com as integrações reais do LinkB2B e pessoas fictícias.
 *
 * A grade acompanha as peças e muda a cada cena: cada cena define as larguras das colunas e as
 * alturas das linhas (o painel mantém o tamanho). Na troca, linhas e pontos deslizam para a nova
 * divisão e só então as peças da cena entram, cada uma preenchendo a sua célula.
 */

/** Tamanho fixo do painel; o que muda a cada cena é como ele é dividido. */
const LARGURA = 480;
const ALTURA = 384;

/** Posição inicial de cada faixa (soma acumulada das medidas). */
const inicios = (medidas: number[]) => medidas.map((_, i) => medidas.slice(0, i).reduce((a, b) => a + b, 0));

type Item =
  | { tipo: 'foto'; pessoa: PessoaFicticia; c: number; l: number }
  | { tipo: 'logo'; src: string; c: number; l: number }
  | { tipo: 'etiqueta'; icone: 'tel' | 'mail'; texto: string; c: number; l: number; w: number }
  | { tipo: 'cartao'; visual: 'ligacao' | 'empresa' | 'agente'; titulo: string; sub: string; c: number; l: number; w: number };

/** Cada cena tem a sua grade: larguras das 4 colunas e alturas das 4 linhas (somam LARGURA e ALTURA). */
type Cena = { nome: string; colunas: number[]; linhas: number[]; itens: Item[] };

const CENAS: Cena[] = [
  {
    nome: 'pessoas',
    colunas: [120, 120, 120, 120],
    linhas: [120, 72, 120, 72],
    itens: [
      { tipo: 'logo', src: '/wppicon.png', c: 1, l: 0 },
      { tipo: 'foto', pessoa: 'marina', c: 2, l: 0 },
      { tipo: 'etiqueta', icone: 'tel', texto: '+55 11 9 5555-0182', c: 1, l: 1, w: 3 },
      { tipo: 'foto', pessoa: 'ricardo', c: 0, l: 2 },
      { tipo: 'logo', src: '/linkedin.png', c: 3, l: 2 },
      { tipo: 'etiqueta', icone: 'mail', texto: 'marina@grupovalenca.com.br', c: 0, l: 3, w: 3 },
    ],
  },
  {
    nome: 'ligacao',
    colunas: [96, 144, 144, 96],
    linhas: [96, 96, 120, 72],
    itens: [
      { tipo: 'logo', src: '/outlook.png', c: 0, l: 0 },
      { tipo: 'foto', pessoa: 'paulo', c: 3, l: 0 },
      { tipo: 'cartao', visual: 'ligacao', titulo: 'Marina Duarte', sub: '4:12', c: 0, l: 1, w: 4 },
      { tipo: 'logo', src: '/pipedrive.png?v=1', c: 1, l: 2 },
      { tipo: 'foto', pessoa: 'ana', c: 2, l: 2 },
    ],
  },
  {
    nome: 'dados',
    colunas: [100, 140, 140, 100],
    linhas: [100, 84, 116, 84],
    itens: [
      { tipo: 'logo', src: '/receita_federal.png', c: 0, l: 0 },
      { tipo: 'logo', src: '/Google_Maps.svg.png', c: 3, l: 0 },
      { tipo: 'cartao', visual: 'empresa', titulo: 'Cerâmica Aurora', sub: 'CNPJ ativo · 3,2 km', c: 0, l: 1, w: 3 },
      { tipo: 'logo', src: '/claude.png', c: 1, l: 2 },
      { tipo: 'logo', src: '/gemini.png', c: 2, l: 2 },
      { tipo: 'cartao', visual: 'agente', titulo: 'Ligar para Marina às 14h', sub: 'Sugestão do agente', c: 1, l: 3, w: 3 },
    ],
  },
];

const DURACAO_CENA = 3400;

function Conteudo({ item }: { item: Item }) {
  switch (item.tipo) {
    case 'foto':
      return (
        <div className={s.foto}>
          <Rosto pessoa={item.pessoa} tamanho={144} className={s.fotoImg} />
        </div>
      );
    case 'logo':
      return (
        <div className={s.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.src} alt="" />
        </div>
      );
    case 'etiqueta':
      return (
        <div className={s.etiqueta}>
          <span className={s.etiquetaIcone}>{item.icone === 'tel' ? <Phone size={16} /> : <Mail size={16} />}</span>
          <span className={s.etiquetaTexto}>{item.texto}</span>
        </div>
      );
    case 'cartao':
      return (
        <div className={s.cartao}>
          {item.visual === 'ligacao' ? (
            <span className={s.cartaoImagem}>
              <Rosto pessoa="marina" tamanho={44} className={s.cartaoImagemFoto} />
            </span>
          ) : item.visual === 'empresa' ? (
            <span className={s.cartaoImagem}>
              <LogoFicticio marca="aurora" tamanho={44} />
            </span>
          ) : (
            <span className={`${s.cartaoImagem} ${s.cartaoIcone}`}>
              <Sparkles size={18} />
            </span>
          )}
          <span className={s.cartaoTexto}>
            <strong>{item.titulo}</strong>
            {item.visual === 'ligacao' ? (
              <span className={s.cartaoAoVivo}>
                <i /> {item.sub}
              </span>
            ) : (
              <span>{item.sub}</span>
            )}
          </span>
          {item.visual === 'empresa' ? <span className={s.cartaoSelo}>92</span> : null}
          {item.visual === 'ligacao' ? (
            <span className={`${s.cartaoSelo} ${s.cartaoSeloVerde}`}>
              <Phone size={15} />
            </span>
          ) : null}
        </div>
      );
  }
}

export function DeckIntegracoes() {
  const [cena, setCena] = useState(0);
  const atual = CENAS[cena];

  useEffect(() => {
    const id = setInterval(() => setCena((n) => (n + 1) % CENAS.length), DURACAO_CENA);
    return () => clearInterval(id);
  }, []);

  return (
    // `data-sempre-anima`: roda mesmo com "reduzir movimento" (é a peça que mostra o produto em ação).
    <div className={s.deck} aria-hidden data-sempre-anima="">
      <div className={s.painel} style={{ aspectRatio: `${LARGURA} / ${ALTURA}` }}>
        {/* Grade da cena atual: as linhas deslizam para a divisão da próxima cena */}
        {/* Linhas verticais em trechos, um por linha da grade: some o trecho que uma peça larga
            (cartão, etiqueta) atravessa, para a linha não cortar a peça. */}
        {inicios(atual.colunas)
          .slice(1)
          .flatMap((x, k) => {
            const ys = inicios(atual.linhas);
            return atual.linhas.map((h, l) => {
              const cortada = atual.itens.some(
                (it) => it.l === l && 'w' in it && it.c < k + 1 && it.c + it.w > k + 1,
              );
              return (
                <i
                  key={`v${k}-${l}`}
                  className={s.linhaV}
                  style={{
                    left: `${(x * 100) / LARGURA}%`,
                    top: `${(ys[l] * 100) / ALTURA}%`,
                    height: `${(h * 100) / ALTURA}%`,
                    opacity: cortada ? 0 : 1,
                  }}
                />
              );
            });
          })}
        {inicios(atual.linhas)
          .slice(1)
          .map((y, k) => (
            <i key={`h${k}`} className={s.linhaH} style={{ top: `${(y * 100) / ALTURA}%` }} />
          ))}

        {CENAS.map((c, i) => {
          const xs = inicios(c.colunas);
          const ys = inicios(c.linhas);
          return c.itens.map((item, k) => {
            const w = 'w' in item ? item.w : 1;
            const largura = c.colunas.slice(item.c, item.c + w).reduce((a, b) => a + b, 0);
            return (
              <div
                key={`${c.nome}-${k}`}
                className={`${s.item} ${i === cena ? s.itemAtivo : ''}`}
                style={{
                  left: `${(xs[item.c] * 100) / LARGURA}%`,
                  top: `${(ys[item.l] * 100) / ALTURA}%`,
                  width: `${(largura * 100) / LARGURA}%`,
                  height: `${(c.linhas[item.l] * 100) / ALTURA}%`,
                  // Entra depois que a grade terminou de deslizar
                  transitionDelay: i === cena ? `${0.45 + k * 0.1}s` : '0s',
                }}
              >
                <Conteudo item={item} />
              </div>
            );
          });
        })}
      </div>
    </div>
  );
}
