import React from 'react';
import s from './MarcaAssistente.module.css';

/** Marca de um assistente (SVG monocromático) pintada com a cor do texto em volta: casa com os dois temas. */
export const MarcaAssistente: React.FC<{ icone: string; tamanho?: number; className?: string }> = ({ icone, tamanho = 18, className }) => (
  <span
    aria-hidden
    className={`${s.marca} ${className ?? ''}`}
    style={{ width: tamanho, height: tamanho, WebkitMaskImage: `url(${icone})`, maskImage: `url(${icone})` }}
  />
);
