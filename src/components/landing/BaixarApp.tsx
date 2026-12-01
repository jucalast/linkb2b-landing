'use client';

import Link from 'next/link';
import { Instrument_Serif } from 'next/font/google';
import { Marca } from '@/components/ui/Marca/Marca';
import { TelaEmpresaMobile } from './TelaEmpresaMobile';
import styles from './Landing.module.css';

const serifa = Instrument_Serif({ weight: '400', style: 'italic', subsets: ['latin', 'latin-ext'], display: 'swap' });

/**
 * `/baixar-app`: para onde vão os botões da landing no celular e o `/login`/`/cadastro` abertos
 * no navegador do celular (middleware). No celular o LinkB2B é só pelo app; ele ainda não está
 * nas lojas, então a página avisa que chega em breve.
 */
export default function BaixarApp() {
  return (
    <div className={styles.pagina}>
      <header className={styles.topo}>
        <div className={styles.topoVidro} aria-hidden>
          <i /><i /><i /><i /><i /><i /><i />
        </div>
        <Link href="/" aria-label="Início">
          <Marca tamanho="md" className={styles.marcaTopo} />
        </Link>
      </header>

      <main className={styles.baixar}>
        <div className={styles.heroBrilho} aria-hidden />
        <div className={styles.baixarTexto}>
          <h1 className={styles.baixarFrase}>
            <span className={styles.apagado}>No celular,</span>
            <br />
            <em className={`${serifa.className} ${styles.serifa}`}>só pelo app.</em>
          </h1>
          <p className={styles.baixarSub}>
            O app do LinkB2B chega em breve na App Store e no Google Play. No computador, entre pelo
            navegador.
          </p>
          <span className={styles.baixarEmBreve}>Em breve nas lojas</span>
        </div>
        <div className={styles.baixarCena}>
          <TelaEmpresaMobile />
        </div>
      </main>
    </div>
  );
}
