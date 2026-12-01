import React from 'react';
import { Asterisk } from 'lucide-react';
import styles from './Marca.module.css';

/**
 * A marca do sistema: asterisco roxo + "LinkB2B" em peso regular, colados.
 * Fonte única — login, cabeçalho do CRM, rodapé, landing usam esta.
 *
 * `sobrePrimaria`: em fundo roxo (barra lateral), o asterisco fica branco —
 * roxo sobre roxo some.
 */
export type TamanhoMarca = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const ICONE: Record<TamanhoMarca, number> = { xs: 13, sm: 20, md: 28, lg: 56, xl: 124 };

interface MarcaProps {
  tamanho?: TamanhoMarca;
  /** Só o asterisco, sem o nome. */
  soIcone?: boolean;
  sobrePrimaria?: boolean;
  className?: string;
}

export const Marca: React.FC<MarcaProps> = ({ tamanho = 'sm', soIcone, sobrePrimaria, className }) => (
  <span
    className={[styles.marca, styles[tamanho], soIcone ? styles.soIcone : '', sobrePrimaria ? styles.sobrePrimaria : '', className ?? ''].join(' ')}
    aria-label="LinkB2B"
  >
    <Asterisk size={ICONE[tamanho]} strokeWidth={2.5} className={styles.icone} aria-hidden />
    {!soIcone && <span className={styles.nome}>LinkB2B</span>}
  </span>
);

export default Marca;
