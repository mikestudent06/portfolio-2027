export function SectionHead({
  index,
  kicker,
  title,
  lede,
  id,
}: {
  index: number;
  kicker: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  id: string;
}) {
  return (
    <header className="section-head">
      <p className="section-kicker" data-reveal>
        <span>{String(index).padStart(2, "0")}</span>
        {kicker}
      </p>
      <h2 id={id} data-reveal>
        {title}
      </h2>
      {lede ? (
        <p className="lede" data-reveal>
          {lede}
        </p>
      ) : null}
    </header>
  );
}
