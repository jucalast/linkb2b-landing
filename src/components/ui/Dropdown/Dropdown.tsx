'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MoreHorizontal, MoreVertical, ChevronDown, CheckSquare, Square } from 'lucide-react';
import { PopoverPortal } from '../Popover';
import styles from './Dropdown.module.css';

export interface DropdownItem {
  label: string | React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  danger?: boolean;
  as?: 'button' | 'div';
  /** Suporte nativo a itens de checkbox / filtro */
  checkbox?: boolean;
  checked?: boolean;
  /** Manter o dropdown aberto após o clique */
  keepOpenOnClick?: boolean;
  disabled?: boolean;
}

export interface DropdownProps {
  items: DropdownItem[];
  iconType?: 'horizontal' | 'vertical';
  align?: 'left' | 'right';
  direction?: 'auto' | 'down' | 'up';
  triggerClassName?: string;
  menuClassName?: string;
  containerClassName?: string;
  iconSize?: number;
  title?: string;
  customTrigger?: React.ReactNode;
  fullWidth?: boolean;

  /** Nova variante de botão estruturado (ex: botão de filtro/seleção do CRM) */
  triggerVariant?: 'icon' | 'button';
  label?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode | number;
  showChevron?: boolean;
  disabled?: boolean;
  /** Já nasce aberto (menu de botão direito: o chamador monta o Dropdown no ponto do clique). */
  defaultOpen?: boolean;
  /** Chamado quando o menu fecha (clique fora, Esc ou escolha de um item). */
  onClose?: () => void;
}

export const Dropdown: React.FC<DropdownProps> = ({
  items,
  iconType = 'horizontal',
  align = 'right',
  direction = 'auto',
  triggerClassName = '',
  menuClassName = '',
  containerClassName = '',
  iconSize = 16,
  title = 'Mais opções',
  customTrigger,
  fullWidth = false,
  triggerVariant = 'icon',
  label,
  icon,
  badge,
  showChevron = true,
  disabled = false,
  defaultOpen = false,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const jaAbriu = useRef(defaultOpen);
  useEffect(() => {
    if (isOpen) jaAbriu.current = true;
    else if (jaAbriu.current) onClose?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      // O menu mora no <body> (portal): cliques nele não são "fora".
      if (containerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setIsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    // Use capture to prevent events from conflicting with target clicks
    document.addEventListener('click', handleOutsideClick, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleOutsideClick, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggleDropdown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (disabled) return;

    setIsOpen((open) => !open);
  };

  // Determina se deve renderizar trigger customizado, botão estruturado ou ícone
  const renderTrigger = () => {
    if (customTrigger) {
      return (
        <div
          onClick={toggleDropdown}
          className={`${styles.customTriggerBtn} ${triggerClassName} ${isOpen ? styles.active : ''}`}
          style={{ width: '100%' }}
          aria-expanded={isOpen}
        >
          {customTrigger}
        </div>
      );
    }

    if (triggerVariant === 'button' || label || icon) {
      return (
        <button
          onClick={toggleDropdown}
          className={`${styles.buttonTrigger} ${triggerClassName} ${isOpen ? styles.active : ''}`}
          type="button"
          aria-expanded={isOpen}
          disabled={disabled}
        >
          {icon && <span className={styles.buttonTriggerIcon}>{icon}</span>}
          {label && <span className={styles.buttonTriggerLabel}>{label}</span>}
          {badge !== undefined && badge !== null && (
            <span className={styles.buttonTriggerBadge}>{badge}</span>
          )}
          {showChevron && (
            <ChevronDown
              size={14}
              className={`${styles.buttonTriggerChevron} ${isOpen ? styles.chevronOpen : ''}`}
            />
          )}
        </button>
      );
    }

    return (
      <button
        onClick={toggleDropdown}
        className={`${styles.triggerBtn} ${triggerClassName} ${isOpen ? styles.active : ''}`}
        title={title}
        type="button"
        aria-expanded={isOpen}
        disabled={disabled}
      >
        {iconType === 'horizontal' ? (
          <MoreHorizontal size={iconSize} />
        ) : (
          <MoreVertical size={iconSize} />
        )}
      </button>
    );
  };

  return (
    <div
      className={`${styles.dropdownContainer} ${containerClassName} ${isOpen ? styles.open : ''} nodrag`}
      style={fullWidth ? { width: '100%', display: 'flex' } : { display: 'inline-flex', width: 'auto' }}
      ref={containerRef}
    >
      {renderTrigger()}

      {isOpen && (
        <PopoverPortal
          anchorRef={containerRef}
          popoverRef={menuRef}
          align={align}
          direction={direction}
          className={`${styles.dropdownMenu} ${styles[align]} ${menuClassName}`}
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((item, idx) => {
            const Component = item.as === 'div' ? 'div' : 'button';
            const isCheckbox = Boolean(item.checkbox);
            return (
              <Component
                key={idx}
                className={`
                  ${styles.dropdownItem}
                  ${item.danger ? styles.danger : ''}
                  ${isCheckbox ? styles.itemCheckboxRow : ''}
                  ${item.disabled ? styles.itemDisabled : ''}
                  ${item.className || ''}
                `}
                onClick={(e) => {
                  if (item.disabled) return;
                  if (item.onClick) {
                    e.stopPropagation();
                    e.preventDefault();
                    item.onClick(e);

                    // Fecha o menu a menos que seja checkbox, div ou keepOpenOnClick
                    const shouldStayOpen = item.as === 'div' || isCheckbox || item.keepOpenOnClick;
                    if (!shouldStayOpen) {
                      setIsOpen(false);
                    }
                  }
                }}
                style={item.style}
                {...(item.as === 'div' ? {} : { type: 'button' as const, disabled: item.disabled })}
              >
                {isCheckbox && (
                  <span className={styles.checkboxIconWrap}>
                    {item.checked ? (
                      <CheckSquare size={14} className={styles.checkboxChecked} />
                    ) : (
                      <Square size={14} className={styles.checkboxUnchecked} />
                    )}
                  </span>
                )}
                {item.icon && !isCheckbox && <span className={styles.itemIcon}>{item.icon}</span>}
                <span className={styles.itemLabel}>{item.label}</span>
              </Component>
            );
          })}
        </PopoverPortal>
      )}
    </div>
  );
};
