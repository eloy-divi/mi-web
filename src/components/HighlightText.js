import styles from './HighlightText.module.css';

// variant="marker" (por defecto): capa de color detrás del texto, tipo
// trazo de rotulador. variant="underline": raya animable bajo el texto,
// pensada para frases que pueden ocupar varias líneas (se pinta con
// background-image, ver HighlightText.module.css, para seguir el texto
// aunque haga wrap). Quien use la variante underline controla el dibujado
// animando la custom property --underline-progress (0 a 1) sobre los
// elementos con la clase styles.underlineText.
export default function HighlightText({ children, variant = 'marker' }) {
  if (variant === 'underline') {
    return (
      <span className={`${styles.text} ${styles.underlineText}`}>{children}</span>
    );
  }

  return (
    <span className={styles.highlight}>
      <span className={styles.mark} aria-hidden="true" />
      <span className={styles.text}>{children}</span>
    </span>
  );
}
