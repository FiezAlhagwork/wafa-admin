import { AppleLogo, GooglePlayLogo } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";

/**
 * Where the customer app is. A store with an address is a link; one without (not published there yet) is a plain
 * label. Set `url` when the app goes live on that store.
 */
const stores = [
  { name: "Google Play", Icon: GooglePlayLogo, url: "https://play.google.com/store/apps/details?id=com.deepcode.wafa" },
  { name: "App Store", Icon: AppleLogo, url: "https://apps.apple.com/us/app/%D9%88%D9%81%D8%A7/id6831228576" },
];

const badge = "inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-neutral-0";

type StoreBadgesProps = {
  /** The focus ring that suits the background the badges sit on. */
  focusClass: string;
};

/** The store badges, as in the hero and the footer. */
export function StoreBadges({ focusClass }: StoreBadgesProps) {
  return stores.map(({ name, Icon, url }) =>
    url ? (
      <a
        key={name}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        dir="ltr"
        className={cn(badge, "transition-colors hover:bg-neutral-800", focusClass)}
      >
        <Icon aria-hidden weight="fill" className="size-5" />
        {name}
      </a>
    ) : (
      <span key={name} dir="ltr" className={badge}>
        <Icon aria-hidden weight="fill" className="size-5" />
        {name}
      </span>
    ),
  );
}
