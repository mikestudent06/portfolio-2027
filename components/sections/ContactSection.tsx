import { CopyButton } from "@/components/sections/CopyButton";
import { SectionHead } from "@/components/sections/SectionHead";
import { copy, liens, person } from "@/lib/content";
import { cv } from "@/lib/cv";

export function ContactSection() {
  return (
    <section id="contact" className="flow-section contact-section" aria-labelledby="contact-title">
      <SectionHead index={6} kicker="Contact" id="contact-title" title={copy.contactTitre} lede={copy.contact} />
      <p className="availability" data-reveal>
        <i aria-hidden="true" />
        {person.availability}
      </p>
      <div className="contact-grid">
        <div className="contact-card" data-reveal>
          <p className="meta">E-mail</p>
          <a className="contact-value" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <div className="contact-actions">
            <a className="btn" href={`mailto:${person.email}`}>
              Écrire
            </a>
            <CopyButton value={person.email} />
          </div>
        </div>
        <div className="contact-card" data-reveal>
          <p className="meta">Téléphone</p>
          <a className="contact-value" href={person.telephoneHref}>
            {person.telephone}
          </a>
          <div className="contact-actions">
            <a className="btn" href={person.telephoneHref}>
              Appeler
            </a>
          </div>
        </div>
        <div className="contact-card" data-reveal>
          <p className="meta">Où</p>
          <p className="contact-value">{person.location}</p>
          <p className="contact-note">Télétravail possible, fuseau UTC+1.</p>
        </div>
      </div>
      <div className="contact-links" data-reveal>
        {liens.map((link) => (
          <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">
            {link.label} ↗
          </a>
        ))}
        <a href={cv.pdf} download>
          CV en PDF ↓
        </a>
      </div>
    </section>
  );
}
