"use client";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="error-page">
      <h1 className="page-title">We couldn’t load this page.</h1>
      <p className="muted">
        Check your connection and try again. If the issue continues, contact
        your administrator.
      </p>
      <button className="btn spacer" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
