import styles from './modal-overlay.module.css';

export const ModalOverlayUI = ({
  onClick,
}: {
  onClick: () => void;
}): React.JSX.Element => (
  <div data-cy="overlay" className={styles.overlay} onClick={onClick} />
);
