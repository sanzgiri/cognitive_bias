import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container not-found">
      <p className="eyebrow">404 · Page not found</p>
      <h1>That bias is not in the encyclopedia.</h1>
      <p>
        The link may be outdated, or the bias may be listed under another name.
      </p>
      <Link href="/" className="button-link">
        Browse all cognitive biases
      </Link>
    </main>
  );
}
