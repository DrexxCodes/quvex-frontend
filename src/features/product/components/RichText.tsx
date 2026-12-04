import { parseRichText } from '../richtext';
import type { Inline } from '../richtext';

function Inlines({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) => (p.type === 'bold' ? <strong key={i}>{p.text}</strong> : p.type === 'italic' ? <em key={i}>{p.text}</em> : <span key={i}>{p.text}</span>))}
    </>
  );
}

/** Renders a stored description as React elements. Nothing is ever injected as HTML. */
export function RichText({ source, className }: { source: string; className?: string }) {
  const blocks = parseRichText(source);
  return (
    <div className={className ?? 'space-y-3 text-sm leading-relaxed'}>
      {blocks.map((b, i) =>
        b.type === 'p' ? (
          <p key={i} className="whitespace-pre-line">
            <Inlines parts={b.inline} />
          </p>
        ) : b.type === 'ul' ? (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {b.items.map((it, j) => (
              <li key={j}>
                <Inlines parts={it} />
              </li>
            ))}
          </ul>
        ) : (
          <ol key={i} className="list-decimal space-y-1 pl-5">
            {b.items.map((it, j) => (
              <li key={j}>
                <Inlines parts={it} />
              </li>
            ))}
          </ol>
        ),
      )}
    </div>
  );
}
