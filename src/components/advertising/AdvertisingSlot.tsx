import { inventory, type AdFormat, type AdTemplate, type PlacementId } from './inventory';

export type PreviewState = 'filled' | 'delayed' | 'empty' | 'blocked' | 'disabled';

export interface AdvertisingSlotProps {
  id: PlacementId;
  template: AdTemplate;
  enabled?: boolean;
  preview?: PreviewState;
  label?: string;
  className?: string;
}

function SponsoredLink() {
  return (
    <a
      className="inline-flex min-h-11 items-center text-sm font-semibold text-me-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-me-focus"
      href="https://pinefold.example/"
      rel="sponsored noreferrer"
    >
      Sponsored link · pinefold.example
    </a>
  );
}

function Creative({ format }: { format: AdFormat }) {
  if (format === 'text-sponsor') {
    return (
      <div className="max-w-lg border-l-2 border-me-border-strong pl-4">
        <p className="text-sm text-me-fg-secondary">Pinefold Press (fictional)</p>
        <p className="mt-1 text-lg font-semibold">A notebook for everyday plans</p>
        <p className="text-sm">Explore pocket journals with recycled paper and stitched bindings.</p>
        <SponsoredLink />
      </div>
    );
  }

  const copy = {
    display: 'Pocket journals for the road',
    'in-feed': 'Explore the linen notebook collection',
    'in-article': 'Plan a weekend walk on paper',
  };

  return (
    <div className={format === 'display' ? 'text-center' : 'max-w-md'}>
      <p className="text-sm text-me-fg-secondary">Pinefold Press (fictional)</p>
      <p className="text-lg font-semibold">{copy[format]}</p>
      {format === 'in-feed' && <p className="text-sm">Six cover colours, in lined or dot grid.</p>}
      {format === 'in-feed' && <SponsoredLink />}
      {format === 'in-article' && <p className="text-sm">Our trail journal has room for maps and field notes.</p>}
    </div>
  );
}

/** Server-rendered reservation. Only the isolated fixture advances preview states. */
export function AdvertisingSlot({
  id, template, enabled, preview = 'disabled', label = 'Advertisement', className,
}: AdvertisingSlotProps) {
  if (process.env.NODE_ENV !== 'test' && process.env.NODE_ENV !== 'development') return null;

  const slot = inventory[id];
  if (!slot || slot.template !== template || !(enabled ?? slot.enabled) || preview === 'disabled') {
    return null;
  }

  const filled = preview === 'filled';
  return (
    <aside
      data-placement={id}
      data-format={slot.format}
      aria-label={filled ? label : undefined}
      aria-hidden={filled ? undefined : true}
      className={[
        'mt-8 mb-8 w-full min-w-0 flex-col items-center justify-center gap-3 rounded-me-lg border border-me-border bg-me-surface p-4 text-me-fg wrap-anywhere print:hidden',
        slot.viewport === 'desktop' ? 'hidden lg:flex' : 'flex',
        slot.size === 'small' ? 'min-h-[200px] md:min-h-[144px]' : 'min-h-[280px] md:min-h-[250px]',
        className,
      ].join(' ')}
    >
      {filled && (
        <>
          <span className="text-xs font-semibold uppercase tracking-wider text-me-fg-secondary">
            Advertisement
          </span>
          <Creative format={slot.format} />
        </>
      )}
    </aside>
  );
}
