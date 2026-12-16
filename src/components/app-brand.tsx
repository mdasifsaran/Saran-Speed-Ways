import styles from "./native-shell.module.css";

export function AppBrand({
  light = false,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <span
      className={styles.brand}
      data-light={light}
      data-compact={compact}
      aria-label="Saran Speed Ways"
    >
      <span className={styles.brandRow}>
        <svg viewBox="0 0 110 62" fill="none" aria-hidden="true">
          <path
            d="M32 9h41v35H28l4-35Zm41 12h16l14 16v12H73V21ZM23 47h80v6H23z"
            fill="currentColor"
          />
          <path d="M79 26h8l9 11H79V26Z" fill={light ? "#123655" : "#f8fbff"} />
          <circle
            cx="42"
            cy="50"
            r="8"
            fill="currentColor"
            stroke={light ? "#123655" : "#f8fbff"}
            strokeWidth="3"
          />
          <circle
            cx="89"
            cy="50"
            r="8"
            fill="currentColor"
            stroke={light ? "#123655" : "#f8fbff"}
            strokeWidth="3"
          />
          <circle cx="42" cy="50" r="3" fill={light ? "#123655" : "#f8fbff"} />
          <circle cx="89" cy="50" r="3" fill={light ? "#123655" : "#f8fbff"} />
          <path
            d="m16 15 43-2-7 6H5l11-4ZM9 27l44-3-7 7H0l9-4Zm8 12 30-3-6 6H8l9-3Z"
            fill="#ff7900"
          />
        </svg>
        <strong>
          SARAN
          <br />
          SPEED WAYS
        </strong>
      </span>
      {!compact && <small>TRANSPORT &amp; LOGISTICS</small>}
    </span>
  );
}
