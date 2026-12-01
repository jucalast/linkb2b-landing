'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { PopoverPortal } from '../Popover';
import styles from './DatePicker.module.css';

export interface DatePickerProps {
    /** Data selecionada (YYYY-MM-DD). */
    value: string;
    /** Callback ao selecionar uma data. */
    onChange: (date: string) => void;
    /** Menor data selecionável (YYYY-MM-DD). */
    minDate?: string;
    /** Maior data selecionável (YYYY-MM-DD). */
    maxDate?: string;
    /** Alinhamento do popover. */
    align?: 'left' | 'right';
    /** Custom trigger button. */
    customTrigger?: React.ReactNode;
    /** Exibir atalhos rápidos (Hoje, Amanhã, +2 dias). */
    showQuickShortcuts?: boolean;
}

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const toISO = (d: Date): string => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const fromISO = (iso: string): Date => {
    const [y, m, d] = (iso || '').split('-').map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d);
};

const isValidISO = (v: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(v);

const capitalizeFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

const startOfMonth = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), 1);
const addMonths = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth() + n, 1);

const buildMonthMatrix = (monthStart: Date): Array<Array<Date | null>> => {
    const year = monthStart.getFullYear();
    const month = monthStart.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = [
        ...Array<null>(firstWeekday).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: Array<Array<Date | null>> = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return weeks;
};

export const DatePicker: React.FC<DatePickerProps> = ({
    value,
    onChange,
    minDate,
    maxDate,
    align = 'left',
    customTrigger,
    showQuickShortcuts = true,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const popoverRef = useRef<HTMLDivElement | null>(null);

    const todayISO = useMemo(() => toISO(new Date()), []);
    const selectedISO = value || todayISO;

    const [viewMonth, setViewMonth] = useState<Date>(() =>
        startOfMonth(isValidISO(selectedISO) ? fromISO(selectedISO) : new Date())
    );

    useEffect(() => {
        if (!isOpen) return;
        if (isValidISO(value)) {
            setViewMonth(startOfMonth(fromISO(value)));
        }
    }, [isOpen, value]);

    useEffect(() => {
        if (!isOpen) return;
        const onOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            // O calendário mora no <body> (portal): cliques nele não são "fora".
            if (containerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
            setIsOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('mousedown', onOutside, true);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onOutside, true);
            document.removeEventListener('keydown', onKey);
        };
    }, [isOpen]);

    const isDisabled = useCallback(
        (iso: string) => (!!maxDate && iso > maxDate) || (!!minDate && iso < minDate),
        [maxDate, minDate]
    );

    const handleSelectDate = (iso: string) => {
        if (isDisabled(iso)) return;
        onChange(iso);
        setIsOpen(false);
    };

    const handleShortcut = (daysToAdd: number) => {
        const d = new Date();
        d.setDate(d.getDate() + daysToAdd);
        const iso = toISO(d);
        if (!isDisabled(iso)) {
            handleSelectDate(iso);
        }
    };

    const weeks = useMemo(() => buildMonthMatrix(viewMonth), [viewMonth]);
    const monthLabel = capitalizeFirst(
        viewMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    );

    const formatDisplay = (iso: string) => {
        if (!iso) return 'Selecionar data';
        try {
            const d = fromISO(iso);
            return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        } catch {
            return iso;
        }
    };

    return (
        <div className={styles.container} ref={containerRef}>
            {customTrigger ? (
                <button
                    type="button"
                    className={styles.customTriggerBtn}
                    onClick={() => setIsOpen(o => !o)}
                >
                    {customTrigger}
                </button>
            ) : (
                <button
                    type="button"
                    className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ''}`}
                    onClick={() => setIsOpen(o => !o)}
                    title="Selecionar data"
                >
                    <CalendarDays size={14} />
                    <span className={styles.triggerValue}>{formatDisplay(value)}</span>
                    <ChevronDown size={13} className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`} />
                </button>
            )}

            {isOpen && (
                <PopoverPortal
                    anchorRef={containerRef}
                    popoverRef={popoverRef}
                    align={align}
                    className={`${styles.popover} ${align === 'right' ? styles.popoverRight : styles.popoverLeft}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className={styles.month}>
                        <div className={styles.monthHeader}>
                            <button
                                type="button"
                                className={styles.navBtn}
                                onClick={() => setViewMonth(addMonths(viewMonth, -1))}
                                title="Mês anterior"
                            >
                                <ChevronLeft size={15} />
                            </button>

                            <span className={styles.monthLabel}>{monthLabel}</span>

                            <button
                                type="button"
                                className={styles.navBtn}
                                onClick={() => setViewMonth(addMonths(viewMonth, 1))}
                                title="Próximo mês"
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>

                        <div className={styles.weekRow}>
                            {WEEKDAYS.map((w, i) => (
                                <span key={i} className={styles.weekday}>{w}</span>
                            ))}
                        </div>

                        <div className={styles.dayGrid}>
                            {weeks.flat().map((date, idx) => {
                                if (!date) {
                                    return <span key={idx} className={`${styles.cell} ${styles.dayOutside}`} />;
                                }
                                const iso = toISO(date);
                                const disabled = isDisabled(iso);
                                const isSelected = iso === value;

                                return (
                                    <span key={idx} className={styles.cell}>
                                        <button
                                            type="button"
                                            className={`${styles.day} ${isSelected ? styles.daySelected : ''}`}
                                            disabled={disabled}
                                            onClick={() => handleSelectDate(iso)}
                                            aria-label={iso}
                                        >
                                            {date.getDate()}
                                        </button>
                                    </span>
                                );
                            })}
                        </div>
                    </div>

                    {showQuickShortcuts && (
                        <div className={styles.quickBar}>
                            <button
                                type="button"
                                className={styles.quickBtn}
                                onClick={() => handleShortcut(0)}
                            >
                                Hoje
                            </button>
                            <button
                                type="button"
                                className={styles.quickBtn}
                                onClick={() => handleShortcut(1)}
                            >
                                Amanhã
                            </button>
                            <button
                                type="button"
                                className={styles.quickBtn}
                                onClick={() => handleShortcut(2)}
                            >
                                +2 dias
                            </button>
                            <button
                                type="button"
                                className={styles.quickBtn}
                                onClick={() => handleShortcut(7)}
                            >
                                1 semana
                            </button>
                        </div>
                    )}
                </PopoverPortal>
            )}
        </div>
    );
};
