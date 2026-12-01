'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** Folga mínima entre o popover e a borda da janela. */
const VIEWPORT_MARGIN = 8;
/** Acima de qualquer modal/overlay do sistema (o maior em uso é 9999999). */
const POPOVER_Z_INDEX = 10000000;
/** Altura mínima aceitável antes de preferir o outro lado. */
const MIN_USEFUL_HEIGHT = 120;

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Seletor que identifica qualquer popover em portal — para "clicar fora" de terceiros ignorá-lo. */
export const POPOVER_PORTAL_SELECTOR = '[data-popover-portal]';

/** True se o alvo do evento está dentro de um popover em portal (que fica fora do DOM do dono dele). */
export const isInsidePopoverPortal = (target: EventTarget | null): boolean =>
    target instanceof Element && !!target.closest(POPOVER_PORTAL_SELECTOR);

export interface PopoverPortalProps {
    /** Elemento que abriu o popover (gatilho). A posição é calculada a partir dele. */
    anchorRef: React.RefObject<HTMLElement | null>;
    /** Lado da âncora em que a borda do popover se alinha. */
    align?: 'left' | 'right';
    /** `auto` abre para baixo e vira para cima quando falta espaço embaixo. */
    direction?: 'auto' | 'down' | 'up';
    /** Distância entre a âncora e o popover. */
    gap?: number;
    /** Faz o popover ter pelo menos a largura da âncora (menus de seleção). */
    matchAnchorWidth?: boolean;
    className?: string;
    style?: React.CSSProperties;
    /** Ref do elemento do popover — para o "clicar fora" do chamador ignorar cliques aqui dentro. */
    popoverRef?: React.MutableRefObject<HTMLDivElement | null>;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
    children: React.ReactNode;
}

interface Placement {
    top: number;
    left: number;
    maxHeight: number;
    minWidth?: number;
}

/**
 * Popover desenhado no `document.body` com `position: fixed`.
 *
 * Por que existe: menus e calendários feitos com `position: absolute` dentro do
 * componente são cortados por qualquer ancestral com `overflow: hidden/auto`
 * (cards, drawers, modais, colunas do quadro) e não passam da borda da janela.
 * Aqui o menu sai da árvore do pai, então nada o corta; a posição é recalculada
 * com a âncora (rolagem, resize, mudança de tamanho do próprio conteúdo) e
 * sempre limitada à janela: vira para cima se faltar espaço embaixo, desliza para
 * dentro se passar da lateral e ganha rolagem interna se não couber em nenhum lado.
 *
 * Quem usa renderiza condicionalmente (`{open && <PopoverPortal …/>}`) e trata o
 * "clicar fora" olhando o gatilho E `popoverRef` — o menu não é mais filho do gatilho
 * no DOM (os eventos do React ainda borbulham pelo portal).
 */
export const PopoverPortal: React.FC<PopoverPortalProps> = ({
    anchorRef,
    align = 'left',
    direction = 'auto',
    gap = 6,
    matchAnchorWidth = false,
    className,
    style,
    popoverRef,
    onClick,
    onMouseLeave,
    children,
}) => {
    const innerRef = useRef<HTMLDivElement | null>(null);
    const [placement, setPlacement] = useState<Placement | null>(null);

    const setRefs = useCallback(
        (node: HTMLDivElement | null) => {
            innerRef.current = node;
            if (popoverRef) popoverRef.current = node;
        },
        [popoverRef]
    );

    const reposition = useCallback(() => {
        const anchor = anchorRef.current;
        const node = innerRef.current;
        if (!anchor || !node) return;

        const a = anchor.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        // Altura/largura naturais: sem o limite que aplicamos na vez anterior.
        const prevMax = node.style.maxHeight;
        node.style.maxHeight = 'none';
        const naturalH = node.scrollHeight;
        const naturalW = node.offsetWidth;
        node.style.maxHeight = prevMax;

        const spaceBelow = vh - a.bottom - gap - VIEWPORT_MARGIN;
        const spaceAbove = a.top - gap - VIEWPORT_MARGIN;

        let openUp: boolean;
        if (direction === 'up') openUp = true;
        else if (direction === 'down') openUp = false;
        else openUp = naturalH > spaceBelow && spaceAbove > spaceBelow;

        // Se o lado preferido for pequeno demais e o outro couber melhor, troca.
        const preferred = openUp ? spaceAbove : spaceBelow;
        const other = openUp ? spaceBelow : spaceAbove;
        if (direction === 'auto' && preferred < Math.min(naturalH, MIN_USEFUL_HEIGHT) && other > preferred) {
            openUp = !openUp;
        }

        const available = Math.max(80, openUp ? spaceAbove : spaceBelow);
        const height = Math.min(naturalH, available);
        const top = openUp ? a.top - gap - height : a.bottom + gap;

        const width = Math.max(naturalW, matchAnchorWidth ? a.width : 0);
        let left = align === 'right' ? a.right - width : a.left;
        left = Math.min(left, vw - width - VIEWPORT_MARGIN);
        left = Math.max(left, VIEWPORT_MARGIN);

        setPlacement((prev) => {
            const next: Placement = {
                top: Math.round(top),
                left: Math.round(left),
                maxHeight: Math.floor(available),
                minWidth: matchAnchorWidth ? Math.round(a.width) : undefined,
            };
            if (
                prev &&
                prev.top === next.top &&
                prev.left === next.left &&
                prev.maxHeight === next.maxHeight &&
                prev.minWidth === next.minWidth
            ) {
                return prev;
            }
            return next;
        });
    }, [anchorRef, align, direction, gap, matchAnchorWidth]);

    // Antes da primeira pintura: sem isto o menu piscaria no canto da tela.
    useIsomorphicLayoutEffect(() => {
        reposition();
    }, [reposition, children]);

    useEffect(() => {
        const onChange = () => reposition();
        // Captura: rolagem de QUALQUER ancestral move a âncora.
        window.addEventListener('scroll', onChange, true);
        window.addEventListener('resize', onChange);
        const node = innerRef.current;
        const ro = typeof ResizeObserver !== 'undefined' && node ? new ResizeObserver(onChange) : null;
        if (ro && node) ro.observe(node);
        return () => {
            window.removeEventListener('scroll', onChange, true);
            window.removeEventListener('resize', onChange);
            ro?.disconnect();
        };
    }, [reposition]);

    if (typeof document === 'undefined') return null;

    return createPortal(
        <div
            ref={setRefs}
            data-popover-portal=""
            className={className}
            onClick={onClick}
            onMouseLeave={onMouseLeave}
            style={{
                ...style,
                position: 'fixed',
                top: placement?.top ?? 0,
                left: placement?.left ?? 0,
                right: 'auto',
                bottom: 'auto',
                margin: 0,
                maxHeight: placement?.maxHeight,
                minWidth: placement?.minWidth,
                overflowY: 'auto',
                zIndex: POPOVER_Z_INDEX,
                // Invisível até medir: evita o salto de posição na abertura.
                visibility: placement ? 'visible' : 'hidden',
            }}
        >
            {children}
        </div>,
        document.body
    );
};
