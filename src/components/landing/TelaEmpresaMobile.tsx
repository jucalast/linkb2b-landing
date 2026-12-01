'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Clock, ExternalLink, MessageSquare,
  MoreHorizontal, Phone, PhoneOff, Plus, User,
} from 'lucide-react';
import { EMPRESAS, LogoFicticio, PESSOAS, Rosto } from './ficticio';
import styles from './Landing.module.css';

/** Ícones da barra de status do iPhone (sinal, wi-fi, bateria). */
function IconesStatus() {
  return (
    <span className={styles.mStatusIcones} aria-hidden>
      <svg width="19" height="12" viewBox="0 0 17 11" fill="currentColor">
        <rect x="0" y="7" width="3" height="4" rx="1" />
        <rect x="4.5" y="5" width="3" height="6" rx="1" />
        <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
        <rect x="13.5" y="0" width="3" height="11" rx="1" />
      </svg>
      <svg width="17" height="12" viewBox="0 0 15 11" fill="currentColor">
        <path d="M7.5 2.2c2.1 0 4 .8 5.4 2.1l1.1-1.1A9.2 9.2 0 0 0 7.5.6 9.2 9.2 0 0 0 1 3.2l1.1 1.1a7.7 7.7 0 0 1 5.4-2.1Z" />
        <path d="M7.5 5.3c1.3 0 2.4.5 3.3 1.3l1.1-1.1a6.2 6.2 0 0 0-8.8 0l1.1 1.1c.9-.8 2-1.3 3.3-1.3Z" />
        <path d="M9.6 7.7 7.5 9.9 5.4 7.7a3 3 0 0 1 4.2 0Z" />
      </svg>
      <span className={styles.mBateria}><i /></span>
    </span>
  );
}

function useCronometro(inicioSeg: number) {
  const [seg, setSeg] = useState(inicioSeg);
  useEffect(() => {
    const t = setInterval(() => setSeg((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
}

type Item = {
  tipo: 'atividade' | 'nota';
  titulo: string;
  data: string;
  feito?: boolean;
  contato?: keyof typeof PESSOAS;
  empresa?: boolean;
  nota?: { assunto: string; texto: string };
};

function CardDaLinhaDoTempo({ item, ultimo }: { item: Item; ultimo: boolean }) {
  return (
    <div className={styles.mItem}>
      <div className={styles.mTrilho}>
        {item.tipo === 'atividade' ? (
          <Phone size={16} style={item.feito ? { color: 'var(--lp-m-verde)' } : undefined} />
        ) : (
          <MessageSquare size={16} />
        )}
        {!ultimo ? <span className={styles.mFio} /> : null}
      </div>
      <div className={styles.mCard}>
        <div className={styles.mCardTopo}>
          {item.tipo === 'atividade' ? (
            <span className={`${styles.mCheck} ${item.feito ? styles.mCheckOk : ''}`}>
              {item.feito ? <Check size={14} strokeWidth={3} /> : null}
            </span>
          ) : null}
          <strong className={item.feito ? styles.mFeito : undefined}>{item.titulo}</strong>
          <MoreHorizontal size={20} className={styles.mMais} />
        </div>
        <div className={styles.mMeta}>
          <span>{item.data}</span>
          {item.contato ? (
            <span className={styles.mChip}><Rosto pessoa={item.contato} tamanho={14} /> {PESSOAS[item.contato].nome}</span>
          ) : null}
          {item.empresa ? (
            <span className={styles.mChip}><LogoFicticio marca="valenca" tamanho={14} redondo /> {EMPRESAS.valenca.nome}</span>
          ) : null}
        </div>
        {item.nota ? (
          <div className={styles.mNota}>
            <p><b>Assunto:</b> {item.nota.assunto}</p>
            <p>{item.nota.texto}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const HOJE: Item[] = [
  { tipo: 'atividade', titulo: 'Ligar para Marina: retomar a proposta', data: '17 de novembro às 14:30', contato: 'marina' },
  { tipo: 'atividade', titulo: 'Enviar amostra técnica', data: '17 de novembro', feito: true, empresa: true },
];

const PRA_FRENTE: Item[] = [
  {
    tipo: 'nota',
    titulo: 'Reunião com a diretoria',
    data: '20 de novembro às 10:00',
    contato: 'ricardo',
    nota: { assunto: 'volume do 1º trimestre', texto: 'Pediu comparativo com o fornecedor atual e prazo para três filiais.' },
  },
];

/**
 * Reprodução da tela da empresa do app mobile (`app/briefing/[orgId].tsx` no repo do Expo).
 * Montada nas medidas reais do app (tela de 393 × 852 pt, tokens `ds`, `Capsule`, `AppText`)
 * e reduzida inteira por `transform: scale`, para a proporção ser a mesma do celular.
 * A foto é uma fachada de fábrica real (Unsplash) sem logo, letreiro ou marca visível.
 */
export function TelaEmpresaMobile() {
  const tempo = useCronometro(4 * 60 + 12);
  const empresa = EMPRESAS.valenca;
  const marina = PESSOAS.marina;

  return (
    <div className={styles.celular} aria-label="Tela da empresa no app LinkB2B">
      <div className={styles.celularTela}>
        <div className={styles.mTela}>
          <div className={styles.mStatus}>
            <span>9:41</span>
            <span className={styles.mIlha} />
            <IconesStatus />
          </div>

          <div className={styles.mScroll}>
            {/* Cabeçalho no canvas: a foto sangra por trás da barra de status e funde na folha */}
            <div className={styles.mHero}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.mHeroFoto} src="/landing/empresa-fachada.jpg" alt="" aria-hidden />
              <div className={styles.mHeroTopo} />
              <div className={styles.mHeroBase} />
              <span className={styles.mVoltar}><ArrowLeft size={22} strokeWidth={2.3} /></span>
              <div className={styles.mOrg}>
                <span className={styles.mOrgLogo}><LogoFicticio marca="valenca" tamanho={72} /></span>
                <div className={styles.mOrgTexto}>
                  <div className={styles.mOrgNome}>
                    <strong>{empresa.nome}</strong>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/linkedin.png" alt="" width={22} height={22} />
                  </div>
                  <span>Av. das Indústrias, 1.480 · Campinas, SP</span>
                  <span className={styles.mDono}><User size={16} /> {PESSOAS.vendedor.nome}</span>
                </div>
              </div>
            </div>

            {/* Folha */}
            <div className={styles.mFolha}>
              <div className={styles.mAbas}>
                <span className={`${styles.mCapsula} ${styles.mCapsulaOn}`}>Detalhes</span>
                <span className={styles.mCapsula}>Contatos <em>6</em></span>
                <span className={styles.mCapsula}>Negócios <em>2</em></span>
              </div>
              <div className={styles.mLinhaAcao}>
                <span className={`${styles.mCapsula} ${styles.mCapsulaSm}`}><ExternalLink size={16} /> Abrir no computador</span>
              </div>
              <div className={styles.mLinhaAcao}>
                <span className={`${styles.mCapsula} ${styles.mCapsulaPrimaria}`}><Plus size={16} /> Nova Tarefa / Anotação</span>
              </div>

              <div className={`${styles.mSecao} ${styles.mSecaoPrimeira}`}>
                <span className={styles.mSecaoTitulo} style={{ color: 'var(--lp-m-verde)' }}>
                  <Clock size={16} /> Hoje ({HOJE.length})
                </span>
                <span className={`${styles.mCapsula} ${styles.mCapsulaSm}`}>Tudo <ChevronDown size={14} /></span>
              </div>
              {HOJE.map((item, i) => (
                <CardDaLinhaDoTempo key={item.titulo} item={item} ultimo={i === HOJE.length - 1} />
              ))}

              <div className={styles.mSecao}>
                <span className={styles.mSecaoTitulo} style={{ color: 'var(--lp-m-primaria)' }}>
                  <ArrowRight size={16} strokeWidth={2.5} /> Pra frente ({PRA_FRENTE.length})
                </span>
              </div>
              {PRA_FRENTE.map((item, i) => (
                <CardDaLinhaDoTempo key={item.titulo} item={item} ultimo={i === PRA_FRENTE.length - 1} />
              ))}
            </div>
          </div>

          {/* Pílula da ligação em andamento */}
          <div className={styles.mLigacao}>
            <Rosto pessoa="marina" tamanho={52} />
            <div className={styles.mLigacaoTexto}>
              <strong>{marina.nome}</strong>
              <span><i className={styles.mPulso} /> {tempo}</span>
            </div>
            <span className={styles.mDesligar}><PhoneOff size={22} /></span>
          </div>

          <span className={styles.mIndicador} aria-hidden />
        </div>
        <span className={styles.mReflexo} aria-hidden />
      </div>
      <span className={`${styles.botaoLateral} ${styles.botaoAcao}`} aria-hidden />
      <span className={`${styles.botaoLateral} ${styles.botaoVolMais}`} aria-hidden />
      <span className={`${styles.botaoLateral} ${styles.botaoVolMenos}`} aria-hidden />
      <span className={`${styles.botaoLateral} ${styles.botaoLigar}`} aria-hidden />
    </div>
  );
}
