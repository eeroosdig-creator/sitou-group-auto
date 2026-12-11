import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-muted">Le lien est peut-être ancien, ou l’annonce n’est plus disponible.</p>
      <Link href="/" className="btn btn-primary mt-6">Retour à l’accueil</Link>
    </div>
  );
}
