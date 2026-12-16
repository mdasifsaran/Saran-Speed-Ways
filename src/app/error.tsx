"use client";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="error-page">
      <h1 className="page-title">We couldn’t load this page.</h1>
      <p className="muted">
        Something went wrong on our server. Please try again shortly.
      </p>
      <button className="btn spacer" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
