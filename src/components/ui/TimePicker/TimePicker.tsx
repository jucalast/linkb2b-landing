'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { PopoverPortal } from '../Popover';
import styles from './TimePicker.module.css';

export interface TimePickerProps {
    /** Horário selecionado no formato HH:mm (ex: "14:00"). */
    value: string;
    /** Callback ao alterar horário. */
    onChange: (time: string) => void;
    /** Alinhamento do popover. */
    align?: 'left' | 'right';
    /** Custom trigger button. */
    customTrigger?: React.ReactNode;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
const ITEM_HEIGHT = 36;

export const TimePicker: React.FC<TimePickerProps> = ({
    value,
    onChange,
    align = 'left',
    customTrigger,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const popoverRef = useRef<HTMLDivElement | null>(null);
    const hoursColumnRef = useRef<HTMLDivElement | null>(null);
    const minutesColumnRef = useRef<HTMLDivElement | null>(null);
    const isProgrammaticScrollRef = useRef(false);

    const [currentHour, currentMinute] = useMemo(() => {
        const raw = (value || '14:00').trim();
        const parts = raw.split(':');
        const h = parts[0] ? parts[0].padStart(2, '0') : '14';
        const m = parts[1] ? parts[1].padStart(2, '0') : '00';
        return [h, m];
    }, [value]);

    const scrollToValues = useCallback((h: string, m: string, smooth = false) => {
        isProgrammaticScrollRef.current = true;
        const hIndex = HOURS.indexOf(h);
        const mIndex = MINUTES.indexOf(m);

        if (hoursColumnRef.current && hIndex !== -1) {
            hoursColumnRef.current.scrollTo({
                top: hIndex * ITEM_HEIGHT,
                behavior: smooth ? 'smooth' : 'auto',
            });
        }
        if (minutesColumnRef.current && mIndex !== -1) {
            minutesColumnRef.current.scrollTo({
                top: mIndex * ITEM_HEIGHT,
                behavior: smooth ? 'smooth' : 'auto',
            });
        }

        setTimeout(() => {
            isProgrammaticScrollRef.current = false;
        }, smooth ? 300 : 50);
    }, []);

    // Scroll inicial ao abrir o popover
    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            scrollToValues(currentHour, currentMinute, false);
        }, 30);
        return () => clearTimeout(timer);
    }, [isOpen]);

    // Fechar ao clicar fora ou apertar Escape
    useEffect(() => {
        if (!isOpen) return;
        const onOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            // A roleta mora no <body> (portal): cliques nela não são "fora".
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

    const handleHoursScroll = (e: React.UIEvent<HTMLDivElement>) => {
        if (isProgrammaticScrollRef.current) return;
        const scrollTop = e.currentTarget.scrollTop;
        const index = Math.round(scrollTop / ITEM_HEIGHT);
        const clampedIndex = Math.max(0, Math.min(HOURS.length - 1, index));
        const newHour = HOURS[clampedIndex];
        if (newHour && newHour !== currentHour) {
            onChange(`${newHour}:${currentMinute}`);
        }
    };

    const handleMinutesScroll = (e: React.UIEvent<HTMLDivElement>) => {
        if (isProgrammaticScrollRef.current) return;
        const scrollTop = e.currentTarget.scrollTop;
        const index = Math.round(scrollTop / ITEM_HEIGHT);
        const clampedIndex = Math.max(0, Math.min(MINUTES.length - 1, index));
        const newMinute = MINUTES[clampedIndex];
        if (newMinute && newMinute !== currentMinute) {
            onChange(`${currentHour}:${newMinute}`);
        }
    };

    const handleSelectHour = (h: string) => {
        const hIndex = HOURS.indexOf(h);
        if (hoursColumnRef.current && hIndex !== -1) {
            hoursColumnRef.current.scrollTo({
                top: hIndex * ITEM_HEIGHT,
                behavior: 'smooth',
            });
        }
        onChange(`${h}:${currentMinute}`);
    };

    const handleSelectMinute = (m: string) => {
        const mIndex = MINUTES.indexOf(m);
        if (minutesColumnRef.current && mIndex !== -1) {
            minutesColumnRef.current.scrollTo({
                top: mIndex * ITEM_HEIGHT,
                behavior: 'smooth',
            });
        }
        onChange(`${currentHour}:${m}`);
    };

    const formattedDisplay = `${currentHour}:${currentMinute}`;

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
                    title="Selecionar horário"
                >
                    <Clock size={14} />
                    <span className={styles.triggerValue}>{formattedDisplay}</span>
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
                    <div className={styles.wheelWrapper}>
                        <div className={styles.wheelColumns}>
                            {/* Roleta de Horas */}
                            <div
                                className={styles.wheelColumn}
                                ref={hoursColumnRef}
                                onScroll={handleHoursScroll}
                            >
                                {HOURS.map((h) => {
                                    const isActive = h === currentHour;
                                    return (
                                        <button
                                            key={h}
                                            type="button"
                                            className={`${styles.wheelItem} ${isActive ? styles.wheelItemActive : ''}`}
                                            onClick={() => handleSelectHour(h)}
                                        >
                                            {h}
                                        </button>
                                    );
                                })}
                            </div>

                            <span className={styles.wheelSeparator}>:</span>

                            {/* Roleta de Minutos */}
                            <div
                                className={styles.wheelColumn}
                                ref={minutesColumnRef}
                                onScroll={handleMinutesScroll}
                            >
                                {MINUTES.map((m) => {
                                    const isActive = m === currentMinute;
                                    return (
                                        <button
                                            key={m}
                                            type="button"
                                            className={`${styles.wheelItem} ${isActive ? styles.wheelItemActive : ''}`}
                                            onClick={() => handleSelectMinute(m)}
                                        >
                                            {m}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </PopoverPortal>
            )}
        </div>
    );
};
