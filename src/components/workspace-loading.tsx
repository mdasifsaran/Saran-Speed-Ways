import styles from "./workspace-loading.module.css";

export function WorkspaceLoading() {
  return (
    <div
      className={styles.loading}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className={styles.label}>Loading your workspace…</span>
      <div className={styles.heading} aria-hidden="true" />
      <div className={styles.cards} aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} />
        ))}
      </div>
    </div>
  );
}
