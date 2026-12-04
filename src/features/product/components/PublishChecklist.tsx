import { Check, Circle } from 'lucide-react';
import type { PublishIssue } from '../types';

const STEPS: Array<{ field: PublishIssue['field'][]; label: string }> = [
  { field: ['title'], label: 'Name' },
  { field: ['description'], label: 'Description' },
  { field: ['category'], label: 'Category' },
  { field: ['price', 'compareAt'], label: 'Price' },
  { field: ['media'], label: 'Photo' },
  { field: ['stock'], label: 'Stock' },
];

/** What is still missing before Publish works. Each row turns green as it is filled in. */
export function PublishChecklist({ issues }: { issues: PublishIssue[] }) {
  const ready = issues.length === 0;
  return (
    <div className="space-y-2" aria-live="polite">
      <p className="text-sm font-medium">{ready ? 'Ready to publish' : `${issues.length} thing${issues.length === 1 ? '' : 's'} to finish`}</p>
      <ul className="space-y-1.5">
        {STEPS.map((s) => {
          const issue = issues.find((i) => s.field.includes(i.field));
          return (
            <li key={s.label} className="flex items-start gap-2 text-sm">
              {issue ? <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />}
              <span className={issue ? 'text-muted-foreground' : ''}>
                {issue ? issue.message : s.label}
                <span className="sr-only">{issue ? ' (to do)' : ' (done)'}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
