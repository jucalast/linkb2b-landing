'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Instrument_Serif } from 'next/font/google';
import { ArrowRight, CheckCircle2, Mail, MessageCircle, Phone, Trophy } from 'lucide-react';
import { Marca } from '@/components/ui/Marca/Marca';
import { EMPRESAS, LogoFicticio, MarcaFicticia, PESSOAS, PessoaFicticia, Rosto } from './ficticio';
import { TelaEmpresaMobile } from './TelaEmpresaMobile';
import { TelaCrmWeb } from './TelaCrmWeb';
import { DeckIntegracoes } from './DeckIntegracoes';
import { TerminalMcp } from './TerminalMcp';
import { ASSISTENTES_MCP } from '@/components/assistentes/assistentesMcp';
import { MarcaAssistente } from '@/components/assistentes/MarcaAssistente';
import styles from './Landing.module.css';

/** Faixa de eventos (fictícios) correndo: o pulso de um dia de vendas. */
const EVENTOS: { marca: MarcaFicticia; pessoa?: PessoaFicticia; texto: string; tipo: 'ganho' | 'ligacao' | 'whats' | 'email' }[] = [
  { marca: 'vertice', texto: 'Negócio ganho · R$ 61.300', tipo: 'ganho' },
  { marca: 'valenca', pessoa: 'marina', texto: 'Ligação de 4m12s', tipo: 'ligacao' },
  { marca: 'pampa', pessoa: 'paulo', texto: 'Respondeu no WhatsApp', tipo: 'whats' },
  { marca: 'nexo', pessoa: 'julia', texto: 'Pediu a proposta por e-mail', tipo: 'email' },
  { marca: 'orion', pessoa: 'ricardo', texto: 'Decisor encontrado', tipo: 'ligacao' },
  { marca: 'bravo', texto: 'Negócio ganho · R$ 27.800', tipo: 'ganho' },
  { marca: 'aurora', pessoa: 'carla', texto: 'Reunião marcada para quinta', tipo: 'email' },
];

function IconeEvento({ tipo }: { tipo: (typeof EVENTOS)[number]['tipo'] }) {
  if (tipo === 'ganho') return <Trophy size={14} className={styles.evGanho} />;
  if (tipo === 'whats') return <MessageCircle size={14} />;
  if (tipo === 'email') return <Mail size={14} />;
  return <Phone size={14} />;
}

function Faixa() {
  const itens = [...EVENTOS, ...EVENTOS];
  return (
    <div className={styles.faixa} aria-hidden>
      <div className={styles.faixaTrilho}>
        {itens.map((e, i) => (
          <span key={i} className={styles.faixaItem}>
            {e.pessoa ? <Rosto pessoa={e.pessoa} tamanho={22} /> : <LogoFicticio marca={e.marca} tamanho={22} redondo />}
            <strong>{e.pessoa ? PESSOAS[e.pessoa].nome : EMPRESAS[e.marca].nome}</strong>
            <IconeEvento tipo={e.tipo} />
            <span>{e.texto}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Serifada itálica para o destaque da frase "o escritório vai junto". */
const serifa = Instrument_Serif({ weight: '400', style: 'italic', subsets: ['latin', 'latin-ext'], display: 'swap' });
/** A mesma serifada, em pé, para os números grandes. */
const serifaNum = Instrument_Serif({ weight: '400', style: 'normal', subsets: ['latin', 'latin-ext'], display: 'swap' });

/**
 * Número que conta de 0 até `ate` quando entra na tela (1,8 s, desacelerando no fim),
 * no formato brasileiro (`27,8`). Roda uma vez.
 */
function Contador({ ate, casas = 0 }: { ate: number; casas?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [valor, setValor] = React.useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let quadro = 0;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const inicio = performance.now();
        const passo = (agora: number) => {
          const p = Math.min(1, (agora - inicio) / 1800);
          setValor(ate * (1 - Math.pow(1 - p, 4)));
          if (p < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, [ate]);
  return (
    <span ref={ref} className={styles.contador}>
      {valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })}
    </span>
  );
}

/** As cinco etapas do funil, do mapa ao contrato. */
const ETAPAS = [
  { verbo: 'Encontre', texto: 'Empresas no mapa por ramo, porte e região, com nota de aderência ao seu cliente ideal.' },
  { verbo: 'Mapeie', texto: 'A hierarquia montada pelo LinkedIn, com quem decide marcado.' },
  { verbo: 'Aborde', texto: 'O agente lê o funil e diz com quem falar hoje e por qual canal.' },
  { verbo: 'Acompanhe', texto: 'Ligação, e-mail e WhatsApp caem no histórico da empresa sozinhos.' },
  { verbo: 'Feche', texto: 'Seu funil, com Pipedrive conectado ou montado aqui mesmo.' },
];

const limitar = (v: number) => Math.min(1, Math.max(0, v));
/** Acelera e desacelera (in-out cúbica): a cena do topo anda devagar nas pontas. */
const suave = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Desacelera no fim (out cúbica): para os blocos que entram. */
const saida = (p: number) => 1 - Math.pow(1 - p, 3);

interface MedidasCena {
  palco: boolean;
  folga: number;
  topo: number;
  crm: { tx: number; ty: number; s: number };
  cel: { tx: number; ty: number; s: number; w: number; h: number };
  b: { tx: number; ty: number } | null;
}

/**
 * Animações presas à rolagem (o valor segue o dedo/a roda, sem transição, então funcionam
 * mesmo com "reduzir movimento" ligado).
 *
 * - Topo: no PC a seção fica parada (`position: sticky`) enquanto se rola a folga abaixo dela;
 *   a frase sai, o CRM web endireita, perde o degradê das bordas e se encaixa inteiro na tela,
 *   e o celular cresce e se afasta para a esquerda. No celular/tablet o mesmo acontece sem prender:
 *   o CRM fica reto na largura toda em cima e o aparelho desce, no tamanho cheio.
 * - `[data-revelar]`: sobe e aparece conforme entra (`--rv`); `[data-rolar]`/`[data-revelar]`
 *   também recebem `--p`, um progresso mais longo usado pelos efeitos de cada seção.
 * - `[data-etapa]`: a etapa que passa no meio da tela acende (o hover do PC, também no toque).
 */
function useCenaRolagem(raiz: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const pagina = raiz.current;
    if (!pagina) return;
    const q = (sel: string) => pagina.querySelector<HTMLElement>(sel);
    const topoEl = q('header');
    const palco = q('[data-palco]');
    const hero = q('[data-hero]');
    const cena = q('[data-hero-cena]');
    const texto = q('[data-hero-texto]');
    const crm = q('[data-hero-crm]');
    const cel = q('[data-hero-celular]');
    const folga = q('[data-hero-folga]');
    const fa = q('[data-hero-a]');
    const fb = q('[data-hero-b]');
    if (!palco || !hero || !cena || !texto || !crm || !cel || !folga) return;
    pagina.classList.add(styles.animado);
    const blocos = Array.from(pagina.querySelectorAll<HTMLElement>('[data-revelar], [data-rolar]'));
    const etapas = Array.from(pagina.querySelectorAll<HTMLElement>('[data-etapa]'));

    let m: MedidasCena | null = null;

    /** Mede em coordenadas do hero (offset*, que ignoram os transforms aplicados). */
    const medir = () => {
      const g = parseFloat(getComputedStyle(hero).paddingLeft) || 0;
      const heroW = hero.clientWidth;
      const innerW = heroW - 2 * g;
      // Onde o hero prende (top do sticky); fora do modo palco, a altura do cabeçalho.
      const topo = parseFloat(getComputedStyle(hero).top) || topoEl?.offsetHeight || 0;
      const ehPalco = folga.offsetHeight > 0;
      const cx = cena.offsetLeft + crm.offsetLeft;
      const cy = cena.offsetTop + crm.offsetTop;
      const cw = crm.offsetWidth;
      const ch = crm.offsetHeight;
      const px = cena.offsetLeft + cel.offsetLeft;
      const py = cena.offsetTop + cel.offsetTop;
      const pw = cel.offsetWidth;
      const ph = cel.offsetHeight;
      if (!cw || !ch || !pw || !ph) {
        m = null;
        return;
      }
      let s1: number, sp: number, L: number, T: number, pl: number, pt: number;
      let b: MedidasCena['b'] = null;
      if (ehPalco) {
        // Área útil: toda a altura visível abaixo do cabeçalho, com respiro curto.
        const areaTop = 12;
        const areaH = window.innerHeight - topo - areaTop - 20;
        // O celular cresce até ~a altura da área e se afasta: só 20% dele fica sobre o CRM.
        sp = Math.min(1.12, (areaH * 0.96) / ph);
        const pws = pw * sp;
        const fora = pws * 0.8;
        // O CRM ocupa o resto da largura (pode passar do tamanho de partida).
        s1 = Math.min(1.2, (innerW - fora) / cw, areaH / ch);
        const cws = cw * s1;
        const chs = ch * s1;
        // Celular + CRM como um grupo centrado na largura
        L = g + fora + (innerW - fora - cws) / 2;
        T = areaTop + (areaH - chs) / 2;
        pl = L - fora;
        pt = areaTop + (areaH - ph * sp) / 2 + 8;
        if (fb) {
          const bx = cena.offsetLeft + fb.offsetLeft;
          const by = cena.offsetTop + fb.offsetTop;
          b = { tx: L + cws - fb.offsetWidth - 24 - bx, ty: T + 44 - by };
        }
      } else {
        sp = 1;
        // CRM na largura toda; o aparelho desce até logo abaixo dele sem passar do fim da cena
        s1 = Math.min(1, innerW / cw, (cena.offsetHeight + 20 - ph * sp) / ch);
        L = g + (innerW - cw * s1) / 2;
        T = cena.offsetTop;
        pl = (heroW - pw * sp) / 2;
        pt = T + ch * s1 - 20;
      }
      m = {
        palco: ehPalco,
        folga: folga.offsetHeight,
        topo,
        // origem do CRM = esquerda/centro: a escala desloca o topo em (h/2)(1 - s)
        crm: { tx: L - cx, ty: T - cy - (ch / 2) * (1 - s1), s: s1 },
        cel: { tx: pl - px, ty: pt - py, s: sp, w: pw, h: ph },
        b,
      };
    };

    const aplicar = () => {
      const vh = window.innerHeight;
      const pr = pagina.getBoundingClientRect();

      if (m) {
        let p: number;
        if (m.palco) {
          p = limitar((m.topo - (palco.getBoundingClientRect().top - pr.top)) / m.folga);
        } else {
          const ateCena = cena.getBoundingClientRect().top - pr.top + pagina.scrollTop - m.topo - 16;
          p = limitar(pagina.scrollTop / Math.max(160, ateCena));
        }
        const e = suave(p);
        const s = 1 + (m.crm.s - 1) * e;
        crm.style.transform =
          `translate3d(${m.crm.tx * e}px, ${m.crm.ty * e}px, 0) perspective(1800px) ` +
          `rotateY(${-10 * (1 - e)}deg) rotateX(${3 * (1 - e)}deg) scale(${s})`;
        crm.style.setProperty('--lp-abre', String(e));

        const sp = 1 + (m.cel.s - 1) * e;
        const ctx = m.cel.tx * e;
        const cty = m.cel.ty * e;
        cel.style.transform = `translate3d(${ctx}px, ${cty}px, 0) scale(${sp})`;
        // "Negócio ganho" acompanha o canto de baixo/esquerda do aparelho
        if (fa) fa.style.translate = `${ctx}px ${cty + m.cel.h * (sp - 1)}px`;
        if (fb) {
          fb.style.translate = m.b
            ? `${m.b.tx * e}px ${m.b.ty * e}px`
            : `${ctx + m.cel.w * (sp - 1)}px ${cty}px`;
        }
        if (m.palco) {
          texto.style.opacity = String(1 - limitar(e * 1.8));
          texto.style.transform = `translate3d(0, ${-60 * e}px, 0)`;
          texto.style.pointerEvents = e > 0.5 ? 'none' : '';
        } else {
          texto.style.opacity = '';
          texto.style.transform = '';
          texto.style.pointerEvents = '';
        }
      }

      for (const el of blocos) {
        const r = el.getBoundingClientRect();
        const t = r.top;
        el.style.setProperty('--rv', saida(limitar((vh - t) / (vh * 0.3))).toFixed(4));
        el.style.setProperty('--p', saida(limitar((vh - t) / (vh * 0.7))).toFixed(4));
        // --passa: 0 quando o bloco aponta embaixo, 1 quando sai em cima (linear: é o que dá paralaxe contínua).
        el.style.setProperty('--passa', limitar((vh - t) / (vh + r.height)).toFixed(4));
      }

      const meio = vh * 0.5;
      for (const el of etapas) {
        const r = el.getBoundingClientRect();
        el.toggleAttribute('data-ativa', r.top <= meio && r.bottom > meio);
      }
    };

    let quadro = 0;
    const agendar = () => {
      if (!quadro) {
        quadro = requestAnimationFrame(() => {
          quadro = 0;
          aplicar();
        });
      }
    };
    const remedir = () => {
      medir();
      agendar();
    };

    remedir();
    pagina.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', remedir);
    const obs = new ResizeObserver(remedir);
    obs.observe(hero);
    obs.observe(crm);
    return () => {
      cancelAnimationFrame(quadro);
      pagina.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', remedir);
      obs.disconnect();
    };
  }, [raiz]);
}

/**
 * Landing pública do LinkB2B (`/` sem login). Usa o próprio visual do sistema: superfícies por token,
 * roxo forte de ação, Avatar redondo e logos. Empresas, pessoas e números da vitrine são fictícios;
 * os números da base (Receita Federal) são reais.
 *
 * `celular` (user-agent, decidido no servidor): no navegador do celular não há login nem cadastro;
 * todos os botões levam a `/baixar-app`.
 */
export default function LandingPage({ celular = false }: { celular?: boolean }) {
  const raiz = useRef<HTMLDivElement>(null);
  useCenaRolagem(raiz);

  return (
    <div ref={raiz} className={styles.pagina}>
      <header className={styles.topo}>
        <div className={styles.topoVidro} aria-hidden>
          <i /><i /><i /><i /><i /><i /><i />
        </div>
        <Marca tamanho="md" className={styles.marcaTopo} />
        <nav className={styles.topoAcoes}>
          {celular ? (
            <Link href="/baixar-app" className={styles.botaoRoxoSm}>Baixar o app</Link>
          ) : (
            <>
              <Link href="/login" className={styles.linkFantasma}>Entrar</Link>
              <Link href="/cadastro" className={styles.botaoRoxoSm}>Criar conta</Link>
            </>
          )}
        </nav>
      </header>

      {/* ── HERO ── (no PC fica preso enquanto a folga rola: a cena se abre) */}
      <div className={styles.heroPalco} data-palco>
      <section className={styles.hero} data-hero>
        <div className={styles.heroBrilho} aria-hidden />
        <div className={styles.heroTexto} data-hero-texto>
          <h1 className={styles.titulo}>
            <span className={styles.tituloLeve}>Seu CRM</span>
            <br />
            <em className={`${serifa.className} ${styles.serifa} ${styles.tituloDestaque}`}>no automático.</em>
          </h1>
          <p className={styles.subtitulo}>
            Preenche o CRM, mapeia quem decide e manda os follow-ups por você.
          </p>
          <div className={styles.heroAcoes}>
            {celular ? (
              <Link href="/baixar-app" className={styles.botaoRoxo}>
                Baixar o app <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link href="/cadastro" className={styles.botaoRoxo}>
                  Começar agora <ArrowRight size={18} />
                </Link>
                <Link href="/login" className={styles.botaoFantasma}>Já tenho conta</Link>
              </>
            )}
          </div>
          <div className={styles.heroProva}>
            <div className={styles.pilha}>
              {(['marina', 'ricardo', 'ana', 'paulo'] as PessoaFicticia[]).map((p, i) => (
                <span key={p} className={styles.pilhaRosto} style={{ zIndex: 10 - i }}>
                  <Rosto pessoa={p} tamanho={30} />
                </span>
              ))}
            </div>
            <span>Decisores, não recepção.</span>
          </div>
        </div>

        <div className={styles.heroCena} data-hero-cena>
          {/* O CRM web por trás, o celular na frente: as duas pontas do mesmo sistema */}
          <div className={styles.crmAtras} data-hero-crm aria-hidden>
            <TelaCrmWeb />
          </div>
          <div className={styles.heroCelular} data-hero-celular>
            <TelaEmpresaMobile />
          </div>
          <div className={`${styles.flutuante} ${styles.flutuanteA}`} data-hero-a>
            <span className={styles.flutIcone}><CheckCircle2 size={16} /></span>
            <div>
              <strong>Negócio ganho</strong>
              <span>Vértice Autopeças · R$ 61.300</span>
            </div>
          </div>
          <div className={`${styles.flutuante} ${styles.flutuanteB}`} data-hero-b>
            <Rosto pessoa="ricardo" tamanho={34} />
            <div>
              <strong>Decisor encontrado</strong>
              <span>Ricardo Lemos · Diretor Industrial</span>
            </div>
          </div>
        </div>
      </section>
      <div className={styles.heroFolga} data-hero-folga aria-hidden />
      </div>

      <Faixa />

      {/* ── NO BOLSO ── */}
      <section className={styles.bolso} data-revelar>
        <h2 className={styles.bolsoFrase} data-rolar>
          <span className={styles.apagado}>Pare de trabalhar para o seu CRM.</span>
          <br />
          <em className={`${serifa.className} ${styles.serifa}`}>Agora ele trabalha para você.</em>
        </h2>
        <p className={styles.bolsoTexto}>
          O LinkB2B preenche o CRM com cada conversa, mapeia quem decide em cada empresa e manda os
          follow-ups na hora certa. Você só fecha.
        </p>
      </section>

      {/* ── ETAPAS ── */}
      <section className={`${styles.secao} ${styles.secaoEtapas}`}>
        <ol className={styles.etapas}>
          {ETAPAS.map((e, i) => (
            <li key={e.verbo} className={styles.etapa1} data-revelar data-etapa>
              <span className={styles.etapaNum}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={styles.etapaVerbo}>
                {e.verbo}
                <em>.</em>
              </h3>
              <p className={styles.etapaTexto}>{e.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── APP NO CELULAR ── */}
      <section className={styles.mobile} data-revelar>
        <div className={styles.mobileTexto}>
          <h2 className={styles.mobileFrase}>
            <span className={styles.apagado}>Entre uma visita</span>
            <br />
            <span className={styles.apagado}>e outra,</span>{' '}
            <em className={`${serifa.className} ${styles.serifa}`}>o escritório vai junto.</em>
          </h2>
          <p className={styles.bolsoTexto}>
            Agenda de ligações, discador e a página de cada empresa no app. O que você fala na rua
            aparece no computador quando você senta.
          </p>
        </div>
        <div className={styles.mobileCena}>
          <TelaEmpresaMobile />
        </div>
      </section>

      {/* ── INTEGRAÇÕES ── */}
      <section className={styles.integracoes} data-revelar>
        <div className={styles.integracoesLado}>
          <span className={styles.etapa}>Integrações</span>
          <h2 className={styles.integracoesFrase}>
            <span className={styles.apagado}>Funciona com</span>
            <br />
            <span className={styles.apagado}>o que</span>{' '}
            <em className={`${serifa.className} ${styles.serifa}`}>você já usa.</em>
          </h2>
          <p className={styles.integracoesTexto}>
            Conecte WhatsApp, e-mail e o seu CRM em Configurações. A base da Receita, o mapa e os
            modelos de IA já vêm ligados.
          </p>
        </div>
        <DeckIntegracoes />
      </section>

      {/* ── ASSISTENTE DE IA (MCP) ── */}
      <section className={styles.mcp} data-revelar>
        <div className={styles.integracoesLado}>
          <span className={styles.etapa}>Assistente de IA · MCP</span>
          <h2 className={styles.integracoesFrase}>
            <span className={styles.apagado}>Peça em português.</span>
            <br />
            <em className={`${serifa.className} ${styles.serifa}`}>Ele faz no CRM.</em>
          </h2>
          <p className={styles.integracoesTexto}>
            Conecte o Claude, ou outro assistente compatível com MCP, em Configurações → Conexões. Ele lê as
            suas tarefas, o histórico de cada negócio, os seus e-mails e o WhatsApp, e registra o que fez.
            Sempre com os seus dados, e só envia o que você aprovar.
          </p>
          <div className={styles.mcpCompativeis}>
            <span className={styles.mcpCompativeisRotulo}>Funciona com</span>
            <ul>
              {ASSISTENTES_MCP.map((a) => (
                <li key={a.id}>
                  <MarcaAssistente icone={a.icone} tamanho={18} />
                  {a.nome.replace('GitHub ', '')}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <TerminalMcp />
      </section>

      {/* ── NÚMEROS REAIS ── */}
      <section className={styles.numeros} data-revelar>
        <div>
          <strong className={serifaNum.className}>
            <Contador ate={69} /> <em>mi</em>
          </strong>
          <span>empresas da base da Receita Federal para você prospectar</span>
        </div>
        <div>
          <strong className={serifaNum.className}>
            <Contador ate={27.8} casas={1} /> <em>mi</em>
          </strong>
          <span>estabelecimentos ativos com endereço no mapa</span>
        </div>
        <div>
          <strong className={serifaNum.className}>
            <Contador ate={3} /> <em>canais</em>
          </strong>
          <span>ligação, e-mail e WhatsApp no mesmo histórico</span>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section className={styles.final} data-revelar>
        <div className={styles.finalBrilho} aria-hidden />
        <h2 className={styles.finalFrase}>
          <span className={styles.tituloLeve}>O próximo </span>
          <span className={styles.tituloDestaque}>sim</span>
          <br />
          <span className={styles.tituloLeve}>está a uma ligação.</span>
        </h2>
        <Link href={celular ? '/baixar-app' : '/cadastro'} className={styles.botaoRoxo}>
          {celular ? 'Baixar o app' : 'Criar minha conta'} <ArrowRight size={18} />
        </Link>
      </section>

      <footer className={styles.rodape}>
        <Marca tamanho="sm" />
        <nav>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos</Link>
          <Link href="/exclusao-de-dados">Exclusão de dados</Link>
        </nav>
        <span className={styles.rodapeNota}>Empresas e pessoas desta página são fictícias.</span>
      </footer>
    </div>
  );
}
