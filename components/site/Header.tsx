import Link from "next/link";

/** Header of the standalone pages (project details, 404). Navigation lives in the guide globe. */
export function Header() {
  return (
    <header className="site-header">
      <Link className="mark" href="/" aria-label="Accueil Michel Mouhani">
        MM
      </Link>
      <Link className="site-back" href="/#projets">
        ← Tous les projets
      </Link>
      <Link className="btn" href="/#contact">
        Me contacter
      </Link>
    </header>
  );
}
