import Link from "next/link";
export default function NotFound() {
  return (
    <div className="error-page">
      <span className="section-label">404</span>
      <h1 className="page-title">This route doesn’t lead anywhere.</h1>
      <Link href="/" className="btn">
        Back to home
      </Link>
    </div>
  );
}
