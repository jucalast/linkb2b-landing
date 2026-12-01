'use client';

/**
 * Réplica estática da tela de empresa do CRM web (`/crm?org=<id>`) para a landing.
 *
 * Não renderiza os componentes reais (eles buscam API e exigem login): reproduz o DOM e as
 * classes de Sidebar, Drawer (ficha da empresa aberta — FocusedOrgView, aba "Detalhes"),
 * CrmCompanyPageView (composer + HistoryTimeline/TimelineEventRow) importando os CSS
 * modules reais, então o visual é o do app. Dados fictícios (`./ficticio`).
 *
 * A tela é montada em 1440×900 e encolhida para a largura do contêiner (ResizeObserver).
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock,
  Copy,
  Edit2,
  ExternalLink,
  FileText,
  Headset,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Moon,
  PanelRight,
  Paperclip,
  Phone,
  Plus,
  QrCode,
  Radar,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Timer,
  User,
  Workflow,
  Zap,
} from 'lucide-react';
import { Marca } from '@/components/ui/Marca/Marca';
import { Dropdown } from '@/components/ui/Dropdown';
import { DatePicker } from '@/components/ui/DatePicker/DatePicker';
import { TimePicker } from '@/components/ui/TimePicker/TimePicker';

import graphStyles from '@/components/network-graph/styles/Graph.module.css';
import sidebarStyles from '@/components/layout/Sidebar.module.css';
import drawerStyles from '@/components/ui/Drawer/Drawer.module.css';
import headerStyles from '@/components/ui/Drawer/components/DrawerHeader.module.css';
import pageStyles from '@/components/crm/CrmCompanyPageView.module.css';
import tlStyles from '@/components/prospecting/HistoryTimeline.module.css';

import { EMPRESAS, LogoFicticio, PESSOAS, Rosto, type PessoaFicticia } from './ficticio';
import moldura from './TelaCrmWeb.module.css';

const LARGURA = 1440;
const nada = () => {};

/* ── Datas relativas a hoje, no formato do TimelineEventRow ("17 de novembro às 14:00") ── */
function dia(offset: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}
function dataHora(offset: number, hora: string): string {
  const d = dia(offset);
  return `${d.getDate()} de ${d.toLocaleDateString('pt-BR', { month: 'long' })} às ${hora}`;
}
function dataCurta(offset: number): string {
  const d = dia(offset);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${String(d.getFullYear()).slice(-2)}`;
}

/** Tema efetivo da página (o app troca o ícone de tema e o puxador do chat por ele). */
function useTema(): 'dark' | 'light' {
  const [tema, setTema] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const ler = () => setTema(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    ler();
    const obs = new MutationObserver(ler);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return tema;
}

/* ════════════════════════════════════════════════════════════════════
   Sidebar (components/layout/Sidebar.tsx) — recolhida, como sem hover
   ════════════════════════════════════════════════════════════════════ */
function SidebarReplica({ tema }: { tema: 'dark' | 'light' }) {
  const s = sidebarStyles;
  const vendedor = PESSOAS.vendedor;
  const item = (Icone: React.ElementType, rotulo: string, ativo = false, extra?: React.ReactNode) => (
    <div className={`${s.navIcon} ${ativo ? s.navIconActive : ''}`}>
      <div className={s.iconContainer}>
        <Icone className={s.iconSide} />
        {extra}
      </div>
      <span className={s.label}>{rotulo}</span>
    </div>
  );

  return (
    <aside className={s.sidenav} data-sidebar>
      <header style={{ height: 'var(--header-height)', display: 'flex', alignItems: 'center', width: '100%', flexShrink: 0 }}>
        <div className={s.headerLogoWrapper} style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <div className={s.iconContainer}>
            <Marca tamanho="md" soIcone sobrePrimaria />
          </div>
          <span
            className={`${s.label} ${s.brandName}`}
            style={{ fontSize: 'var(--font-lg)', fontWeight: 'var(--weight-regular)', letterSpacing: '-0.01em', marginLeft: '-12px' }}
          >
            LinkB2B
          </span>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', marginBottom: '32px', position: 'relative' }}>
        <div className={s.profileInner}>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <div style={{ minWidth: '44px', display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', overflow: 'hidden', position: 'relative', border: '1px solid var(--sw-border-strong)', display: 'flex' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={vendedor.foto} alt={vendedor.nome} width={36} height={36} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                </div>
              </div>
            </div>
            <div className={s.label} style={{ display: 'flex', flexDirection: 'column', paddingRight: '8px', paddingLeft: '8px', flex: 1, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '6px' }}>
                <span style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--sw-text-base)', fontSize: 'var(--font-2xs)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, flex: 1 }}>
                  {vendedor.nome}
                </span>
                <div className={s.logoutBtn}><LogOut size={14} /></div>
              </div>
              <span className={s.companyLink}>Atlas Comercial</span>
            </div>
          </div>
          <div
            className={s.tasksRow}
            style={{ display: 'flex', alignItems: 'center', width: 'calc(100% - 12px)', marginTop: '8px', marginLeft: '6px', marginRight: '6px', padding: '4px 0', borderRadius: 'var(--ui-radius-card)', background: 'transparent' }}
          >
            <div className={s.tasksNumber} style={{ minWidth: '44px', display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ color: 'var(--sw-status-success)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--font-2xs)', lineHeight: 'var(--leading-none)' }}>7</span>
            </div>
            <div className={s.label} style={{ display: 'flex', alignItems: 'center', paddingRight: '8px', paddingLeft: '8px', flex: 1, overflow: 'hidden' }}>
              <span style={{ color: 'var(--sw-status-success)', fontWeight: 'var(--weight-medium)', fontSize: 'var(--font-3xs)', whiteSpace: 'nowrap' }}>Tarefas pra hoje</span>
            </div>
          </div>
        </div>
      </div>

      {item(PanelRight, 'Painel', true)}
      {item(Workflow, 'Mapeador')}
      {item(Zap, 'Smart Sync')}
      {item(Radar, 'Prospecção')}
      {item(Headset, 'Copiloto')}
      {item(MessageSquare, 'Mensagens', false, <span className={s.unreadBadge}>3</span>)}
      {item(Timer, 'Produtividade')}

      <div className={s.navBottomGroup}>
        {item(QrCode, 'APK Mobile')}
        {item(tema === 'dark' ? Sun : Moon, 'Tema')}
        {item(Settings, 'Preferências')}
      </div>
    </aside>
  );
}

/* ════════════════════════════════════════════════════════════════════
   Drawer com a ficha aberta (Drawer.tsx + FocusedOrgView.tsx, aba Detalhes)
   ════════════════════════════════════════════════════════════════════ */
function GoogleLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
    </svg>
  );
}

const EMPRESA = {
  nome: EMPRESAS.valenca.nome,
  ramo: EMPRESAS.valenca.ramo,
  endereco: 'Av. das Indústrias, 1200 - Distrito Industrial, Jundiaí - SP',
  enderecoCurto: 'Distrito Industrial, Jundiaí - SP',
  cnpj: '12.345.678/0001-90',
  site: 'grupovalenca.com.br',
  telefone: '(11) 3456-7890',
  etapa: 'Proposta enviada',
  valor: 'R$ 48.500,00',
  contatos: 4,
  negocios: 1,
};

function DrawerReplica() {
  const d = drawerStyles;
  const h = headerStyles;

  const linhaCampo = (icone: React.ReactNode, rotulo: string, valor: React.ReactNode) => (
    <div className={d.fieldRow}>
      <div className={d.fieldLeft}>
        <div className={d.fieldIcon}>{icone}</div>
        <span className={d.fieldLabel}>{rotulo}</span>
      </div>
      <div className={d.fieldValue}>{valor}</div>
    </div>
  );
  const copiar = (
    <button type="button" className={d.channelCopyBtn} tabIndex={-1}>
      <Copy size={16} />
    </button>
  );

  return (
    <div className={`${d.drawerWrapper} ${d.drawerWrapperOpen}`}>
      <div className={d.drawerInner}>
        <div className={`${d.drawerListCard} ${d.drawerListCardSemCartao}`}>
          <div className={d.drawerList}>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', overflow: 'hidden' }}>
              <div className={d.drawerCardContainer}>
                {/* Topo (DrawerHeader dentro do card) */}
                <div className={`${h.drawerHeader} ${h.drawerHeaderDentroDoCard}`}>
                  <div className={h.focusHeader}>
                    <button type="button" className={h.backToListBtn} tabIndex={-1}>
                      <ArrowLeft size={14} />
                      <span>Voltar para o CRM</span>
                    </button>
                    <div className={h.focusHeaderActions}>
                      <button type="button" className={h.refreshBtn} tabIndex={-1} aria-label="Abrir mensagens do WhatsApp">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/wppicon.png" alt="" width={16} height={16} />
                      </button>
                      <Dropdown items={[]} iconType="horizontal" iconSize={20} title="Mais opções" />
                      <button type="button" className={h.refreshBtn} tabIndex={-1} title="Sincronizar agora">
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Hero */}
                <div className={d.drawerHero}>
                  <div className={d.drawerLogoWrapper}>
                    <div style={{ width: 52, height: 52, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                      <LogoFicticio marca="valenca" tamanho={52} />
                    </div>
                  </div>
                  <div className={d.drawerIdentity}>
                    <div className={d.drawerNameRow}>
                      <h2 className={d.drawerOrgName}>{EMPRESA.nome}</h2>
                      <span className={d.linkedinIconLink}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/linkedin.png" alt="LinkedIn" style={{ width: 17, height: 17, objectFit: 'contain' }} />
                      </span>
                    </div>
                    <div className={d.drawerMetaRow}>
                      <span className={d.drawerOrgAddress}>
                        <MapPin size={12} className={d.drawerMetaIcon} />
                        <span className={d.drawerMetaText}>{EMPRESA.enderecoCurto}</span>
                      </span>
                      <span className={d.drawerOrgOwner}>
                        <User size={12} className={d.drawerMetaIcon} />
                        <span className={d.drawerMetaText}>{PESSOAS.vendedor.nome}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Abas (no CRM a aba Histórico some: o histórico está no painel ao lado) */}
                <div className={d.drawerNav}>
                  <button type="button" className={`${d.drawerNavBtn} ${d.drawerNavBtnActive}`} tabIndex={-1}>
                    <span>Detalhes</span>
                  </button>
                  <button type="button" className={d.drawerNavBtn} tabIndex={-1}>
                    <span>Contatos</span>
                    <span className={d.drawerTabBadge}>{EMPRESA.contatos}</span>
                  </button>
                  <button type="button" className={d.drawerNavBtn} tabIndex={-1}>
                    <span>Negócios</span>
                    <span className={d.drawerTabBadge}>{EMPRESA.negocios}</span>
                  </button>
                </div>

                <div className={d.drawerTabContent}>
                  <div className={d.drawerInfoPane}>
                    <div className={d.searchFieldsBox}>
                      <Search size={13} className={d.searchFieldsIcon} />
                      <input type="text" placeholder="Filtrar campos..." className={d.searchFieldsInput} readOnly tabIndex={-1} />
                    </div>

                    {/* Dados Cadastrais */}
                    <div className={d.drawerInfoCard}>
                      <div className={d.drawerInfoCardHeader}>
                        <span>Dados Cadastrais</span>
                        <button type="button" className={d.editCardBtn} tabIndex={-1}>
                          <Edit2 size={11} />
                          <span>Editar</span>
                        </button>
                      </div>
                      <div className={d.drawerInfoCardBody}>
                        {linhaCampo(
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src="/receita_federal.png" alt="Receita Federal" className={d.receitaFederalIcon} />,
                          'CNPJ',
                          <>
                            <span className={d.fieldEllipsisText}>{EMPRESA.cnpj}</span>
                            {copiar}
                          </>,
                        )}
                        {linhaCampo(
                          <GoogleLogo size={16} />,
                          'Domínio / Site',
                          <>
                            <span className={d.fieldValueLink}>
                              <span className={d.fieldEllipsisText}>{EMPRESA.site}</span>
                              <ExternalLink size={13} style={{ opacity: 0.6, flexShrink: 0 }} />
                            </span>
                            {copiar}
                          </>,
                        )}
                        {linhaCampo(
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src="/telefone.png" alt="Telefone" className={d.channelBrandIcon} />,
                          'Telefone',
                          <>
                            <span className={d.fieldValueLink}>
                              <span className={d.fieldEllipsisText}>{EMPRESA.telefone}</span>
                            </span>
                            {copiar}
                          </>,
                        )}
                        {linhaCampo(
                          <Briefcase size={15} />,
                          'Segmento',
                          <span className={d.fieldEllipsisText}>{EMPRESA.ramo}</span>,
                        )}
                        {linhaCampo(
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src="/Google_Maps.svg.png" alt="Google Maps" className={d.channelBrandIcon} />,
                          'Endereço',
                          <>
                            <span className={d.fieldEllipsisText}>{EMPRESA.endereco}</span>
                            <span className={d.mapsDirectLink}><ExternalLink size={14} /></span>
                            {copiar}
                          </>,
                        )}
                      </div>
                    </div>

                    {/* Resumo */}
                    <div className={d.drawerInfoCard} style={{ position: 'relative', zIndex: 10 }}>
                      <div className={d.drawerInfoCardHeader}>
                        <span>Resumo</span>
                      </div>
                      <div className={d.drawerInfoCardBody}>
                        <div className={d.fieldRow}>
                          <div className={d.fieldLeft}><span className={d.fieldLabel}>Etapa</span></div>
                          <div className={d.stageSelectorWrapper}>
                            <Dropdown
                              align="right"
                              items={[]}
                              customTrigger={
                                <div className={d.stageChangeBtn} role="button">
                                  <span>{EMPRESA.etapa}</span>
                                  <ChevronDown size={13} className={d.stageChevron} />
                                </div>
                              }
                            />
                          </div>
                        </div>
                        <div className={d.fieldRow}>
                          <div className={d.fieldLeft}><span className={d.fieldLabel}>Proprietário</span></div>
                          <span className={d.fieldValue}>{PESSOAS.vendedor.nome}</span>
                        </div>
                        <div className={d.fieldRow}>
                          <div className={d.fieldLeft}><span className={d.fieldLabel}>ICP Score</span></div>
                          <span className={d.fieldValue}>Tier A (86%)</span>
                        </div>
                        <div className={d.fieldRow}>
                          <div className={d.fieldLeft}><span className={d.fieldLabel}>Valor</span></div>
                          <button type="button" className={`${d.valueDisplayBtn} ${d.valueDisplayBtnPositive}`} tabIndex={-1}>
                            <span>{EMPRESA.valor}</span>
                            <Edit2 size={11} className={d.valueEditIcon} />
                          </button>
                        </div>
                        <div className={d.fieldRow}>
                          <div className={d.fieldLeft}><span className={d.fieldLabel}>Orçamento</span></div>
                          <button type="button" className={d.budgetAttachBtn} tabIndex={-1}>
                            <Paperclip size={12} />
                            <span>Anexar Orçamento</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   Página da empresa (CrmCompanyPageView.tsx): composer + histórico
   ════════════════════════════════════════════════════════════════════ */
type Evento = {
  id: string;
  tipo: 'activity' | 'note' | 'file';
  icone: React.ReactNode;
  titulo: string;
  quando: string;
  usuario: string;
  contato?: PessoaFicticia;
  feito?: boolean;
  subtexto?: string;
  arquivo?: { nome: string; tamanho: string };
  conteudo?: string;
};

function LinhaDoHistorico({ ev, ultimo }: { ev: Evento; ultimo: boolean }) {
  const t = tlStyles;
  const meta: React.ReactNode[] = [
    <span key="q" className={t.metaItem} suppressHydrationWarning>{ev.quando}</span>,
    <span key="u" className={t.metaItem}>{ev.usuario}</span>,
  ];
  if (ev.contato) {
    meta.push(
      <span key="c" className={t.metaItem}>
        <Rosto pessoa={ev.contato} tamanho={14} />
        <span>{PESSOAS[ev.contato].nome}</span>
      </span>,
    );
  }
  meta.push(
    <span key="e" className={t.metaItem}>
      <span style={{ width: 14, height: 14, borderRadius: 3, overflow: 'hidden', display: 'inline-flex', flexShrink: 0 }}>
        <LogoFicticio marca="valenca" tamanho={14} />
      </span>
      <span>{EMPRESA.nome}</span>
    </span>,
  );

  return (
    <div className={t.eventRow}>
      <div className={t.timelineSide}>
        <div className={`${t.iconCircle} ${ev.feito ? t.iconCircleDone : ''}`}>{ev.icone}</div>
        {!ultimo && <div className={t.dashedLine} />}
      </div>
      <div className={`${t.eventCard} ${ev.feito ? t.eventCardDone : ''}`}>
        <div className={t.eventHeader} style={{ position: 'relative' }}>
          <div className={t.titleArea}>
            {ev.tipo === 'activity' &&
              (ev.feito ? (
                <button type="button" tabIndex={-1} style={{ background: 'transparent', border: 'none', padding: 0, display: 'flex', alignItems: 'center' }}>
                  <Check size={12} className={t.doneCheck} />
                </button>
              ) : (
                <button type="button" tabIndex={-1} className={t.checkboxBtn}>
                  <Check size={10} className={t.checkboxCheckIcon} />
                </button>
              ))}
            <span className={t.eventTitle}>{ev.titulo}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Dropdown items={[]} iconType="horizontal" align="right" title="Ações do registro" />
          </div>
        </div>

        <div className={t.eventMeta}>
          {meta.map((m, i) => (
            <React.Fragment key={i}>
              {m}
              {i < meta.length - 1 && <span className={t.metaSeparator}>•</span>}
            </React.Fragment>
          ))}
        </div>

        {ev.subtexto && <div className={t.eventSubtext}>{ev.subtexto}</div>}

        {ev.arquivo && (
          <div className={t.pdfAttachmentWrapper}>
            <button type="button" tabIndex={-1} className={t.pdfAttachmentLink}>
              <span className={t.pdfAttachmentText}>{ev.arquivo.nome}</span>
              <span className={t.pdfAttachmentSize}>({ev.arquivo.tamanho})</span>
            </button>
          </div>
        )}

        {ev.conteudo && (
          <div className={`${t.eventContent} ${t.callNote}`}>
            <div>{ev.conteudo}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function PaginaDaEmpresa() {
  const p = pageStyles;
  const t = tlStyles;
  const vendedor = PESSOAS.vendedor.nome;

  const hoje: Evento[] = [
    { id: 'h1', tipo: 'activity', icone: <Phone size={14} />, titulo: 'Ligar para a Marina e confirmar o pedido-piloto', quando: dataHora(0, '14:00'), usuario: vendedor, contato: 'marina' },
  ];
  const praFrente: Evento[] = [
    { id: 'f1', tipo: 'activity', icone: <Calendar size={14} />, titulo: 'Reunião de apresentação com a diretoria', quando: dataHora(2, '10:00'), usuario: vendedor, contato: 'ricardo' },
    { id: 'f2', tipo: 'activity', icone: <Mail size={14} />, titulo: 'Enviar proposta revisada com o volume trimestral', quando: dataHora(5, '09:30'), usuario: vendedor, contato: 'ana' },
  ];
  const historico: Evento[] = [
    {
      id: 'n1', tipo: 'note', icone: <MessageSquare size={14} />, titulo: 'Anotação', quando: dataHora(-1, '16:20'), usuario: vendedor, contato: 'marina',
      conteudo: 'Marina gostou das amostras. Quer fechar um pedido-piloto antes do fim do mês e levar a proposta para o diretor industrial aprovar.',
    },
    {
      id: 'o1', tipo: 'file', icone: <FileText size={14} style={{ color: 'var(--sw-primary, #818cf8)' }} />, titulo: 'Orçamento: proposta-grupo-valenca.pdf', quando: dataHora(-2, '11:05'), usuario: 'Você',
      subtexto: `Valor Proposto: ${EMPRESA.valor}`, arquivo: { nome: 'proposta-grupo-valenca.pdf', tamanho: '412.6 KB' },
    },
    { id: 'a1', tipo: 'activity', icone: <CheckCircle2 size={14} />, titulo: 'Primeiro contato pelo WhatsApp', quando: dataHora(-6, '09:00'), usuario: vendedor, contato: 'marina', feito: true },
  ];

  const filtro = (
    <Dropdown
      items={[]}
      align="right"
      title="Filtrar histórico"
      fullWidth={false}
      containerClassName={t.filterDropdown}
      customTrigger={
        <span className={t.filterTrigger}>
          <span>Todos</span>
          <ChevronDown size={12} className={t.filterChevron} />
        </span>
      }
    />
  );
  const cabecalho = (rotulo: string, icone: React.ReactNode, classe: string, comFiltro: boolean) => (
    <div className={t.sectionHeaderRow}>
      <div className={`${t.sectionHeader} ${classe}`}>
        {icone}
        <span>{rotulo}</span>
      </div>
      {comFiltro ? filtro : null}
    </div>
  );
  const pill = (img: string | null, rotulo: string, ativo = false) => (
    <button type="button" tabIndex={-1} className={`${p.activityTypePill} ${ativo ? p.activityTypePillActive : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {img && <img src={img} alt={rotulo} className={p.activityTypePillImg} />}
      <span>{rotulo}</span>
    </button>
  );

  return (
    <div className={p.pageContainer}>
      <div className={p.rightPane}>
        <div className={p.rightContent}>
          {/* Composer */}
          <div className={p.composerBox}>
            <div className={p.composerTabs}>
              <button type="button" tabIndex={-1} className={`${p.composerTabBtn} ${p.composerTabActive}`}>
                <Plus size={14} />
                <span>Tarefa</span>
              </button>
              <button type="button" tabIndex={-1} className={p.composerTabBtn}>
                <FileText size={14} />
                <span>Anotações</span>
              </button>
            </div>
            <div className={p.composerBody}>
              <form className={p.activityFormWrap} onSubmit={(e) => e.preventDefault()}>
                <div className={p.activityTypePills}>
                  {/* Sem CRM conectado o logo do CRM some da pílula "Tarefa" (data-crm="sem"). */}
                  {pill(null, 'Tarefa', true)}
                  {pill('/telefone.png', 'Chamada')}
                  {pill('/Google_Maps.svg.png', 'Reunião')}
                  {pill('/outlook.png', 'E-mail')}
                  {pill('/wppicon.png', 'WhatsApp')}
                  {pill('/linkedin.png', 'LinkedIn')}
                </div>
                <div className={p.composerSubjectRow}>
                  <input type="text" readOnly tabIndex={-1} placeholder="O que precisa ser feito? (ex: Ligar para o diretor)" className={p.composerSubjectInput} />
                </div>
                <div className={p.composerNoteRow}>
                  <textarea readOnly tabIndex={-1} rows={2} placeholder="Detalhes ou pauta (opcional)" className={p.composerFluidTextarea} />
                </div>
                <div className={p.composerBottomBar}>
                  <div className={p.composerLeftControls}>
                    <Dropdown
                      items={[]}
                      align="left"
                      fullWidth={false}
                      customTrigger={
                        <div className={p.microChip}>
                          <User size={14} className={p.microChipIcon} />
                          <span className={p.microChipText}>Vincular contato</span>
                          <ChevronDown size={13} className={p.microChipChevron} />
                        </div>
                      }
                    />
                    <Dropdown
                      items={[]}
                      align="left"
                      fullWidth={false}
                      customTrigger={
                        <div className={p.microChip}>
                          <Briefcase size={14} className={p.microChipIcon} />
                          <span className={p.microChipText}>Vincular oportunidade</span>
                          <ChevronDown size={13} className={p.microChipChevron} />
                        </div>
                      }
                    />
                    <span className={p.dividerSmall} aria-hidden="true" />
                    <div className={p.dateTimeGroup}>
                      <DatePicker
                        value=""
                        onChange={nada}
                        align="right"
                        customTrigger={
                          <div className={`${p.microChip} ${p.microChipActive} ${p.microChipJoinStart}`}>
                            <span className={p.microChipText} suppressHydrationWarning>{dataCurta(0)}</span>
                            <ChevronDown size={13} className={p.microChipChevron} />
                          </div>
                        }
                      />
                      <TimePicker
                        value="14:00"
                        onChange={nada}
                        align="right"
                        customTrigger={
                          <div className={`${p.microChip} ${p.microChipActive} ${p.microChipJoinEnd}`}>
                            <span className={p.microChipText}>14:00</span>
                            <ChevronDown size={13} className={p.microChipChevron} />
                          </div>
                        }
                      />
                    </div>
                  </div>
                  <button type="button" tabIndex={-1} className={p.composerSendBtn} disabled>
                    <ArrowUp size={16} />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Histórico (HistoryTimeline): Hoje, Pra Frente, Histórico & Anotações */}
          <div className={p.historyTimelineWrapper}>
            <div className={t.container}>
              <div className={t.timeline}>
                <div className={t.section}>
                  {cabecalho(`Hoje (${hoje.length})`, <Clock size={14} />, t.sectionToday, false)}
                  {hoje.map((ev, i) => <LinhaDoHistorico key={ev.id} ev={ev} ultimo={i === hoje.length - 1} />)}
                </div>
                <div className={t.section}>
                  {cabecalho(`Pra Frente (${praFrente.length})`, <ArrowRight size={14} />, t.sectionUpcoming, true)}
                  {praFrente.map((ev, i) => <LinhaDoHistorico key={ev.id} ev={ev} ultimo={i === praFrente.length - 1} />)}
                </div>
                <div className={t.section}>
                  {cabecalho(`Histórico & Anotações (${historico.length})`, <CheckCircle2 size={14} />, t.sectionHistory, false)}
                  {historico.map((ev, i) => <LinhaDoHistorico key={ev.id} ev={ev} ultimo={i === historico.length - 1} />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   Componente exportado: moldura de navegador + tela escalada
   ════════════════════════════════════════════════════════════════════ */
export function TelaCrmWeb({ className }: { className?: string }) {
  const g = graphStyles;
  const tema = useTema();
  const ref = useRef<HTMLDivElement>(null);
  const [esc, setEsc] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => {
      const w = el.clientWidth;
      if (w > 0) setEsc(w / LARGURA);
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const claro = tema === 'light';

  return (
    <div className={`${moldura.moldura} ${className ?? ''}`}>
      <div className={moldura.barra} aria-hidden="true">
        <div className={moldura.pontos}>
          <span className={moldura.ponto} />
          <span className={moldura.ponto} />
          <span className={moldura.ponto} />
        </div>
        <div className={moldura.url}>
          <Lock size={11} />
          <span>app.linkb2b.com.br/crm</span>
        </div>
        <div style={{ width: 42, flexShrink: 0 }} />
      </div>

      <div
        ref={ref}
        className={moldura.janela}
        style={esc ? ({ '--esc': esc } as React.CSSProperties) : undefined}
        role="img"
        aria-label={`Tela do CRM do LinkB2B com a ficha de ${EMPRESA.nome}, o composer de tarefas e o histórico`}
      >
        <div className={moldura.tela} aria-hidden="true" inert>
          <div className={`${g.container} ${g.containerCrm}`}>
            <div className={`${g.navShell} ${g.navShellCrm}`}>
              <SidebarReplica tema={tema} />
              <DrawerReplica />
            </div>

            <div className={`${g.mainWrapper} ${g.mainWrapperCrm}`}>
              <div className={`${g.contentWrapper} ${g.contentWrapperCrm}`}>
                <div className={`${g.mainColumn} ${g.mainColumnCrm} ${g.mainColumnCrmComDrawer}`}>
                  <div className={g.mainContent}>
                    <div className={g.graphWrapper}>
                      <PaginaDaEmpresa />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Puxador do chat recolhido (CollapsedChatHandle) */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: claro ? 'var(--sw-primary)' : 'var(--sw-sidebar)',
              borderTop: claro ? '1px solid rgba(0, 0, 0, 0.1)' : '1px solid rgba(255, 255, 255, 0.14)',
              borderBottom: claro ? '1px solid rgba(0, 0, 0, 0.1)' : '1px solid rgba(255, 255, 255, 0.14)',
              borderLeft: claro ? '1px solid rgba(0, 0, 0, 0.1)' : '1px solid rgba(255, 255, 255, 0.14)',
              borderRight: 'none',
              borderRadius: '8px 0 0 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              padding: '0 2px 0 0',
              width: '24px',
              height: '80px',
              boxShadow: claro ? '-2px 0 8px rgba(0, 0, 0, 0.08)' : '-2px 0 12px rgba(0, 0, 0, 0.4)',
              zIndex: 20,
              color: claro ? '#ffffff' : 'var(--sw-text-muted)',
            }}
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TelaCrmWeb;
