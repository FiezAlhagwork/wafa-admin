import type { ReactNode } from "react";
import Image from "next/image";
import {
  ArrowsOut,
  Calendar,
  Envelope,
  FacebookLogo,
  IdentificationCard,
  ImageSquare,
  InstagramLogo,
  LinkSimple,
  MapPin,
  MapTrifold,
  Phone,
  SignIn,
  Storefront,
  Trash,
  User,
} from "@phosphor-icons/react/ssr";
import { Card, CardHeader, IconButton, Latin } from "@/components/ui";
import type { AdminMerchantDetail, MerchantLink } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import { presentLinks, safeHref, shortUrl } from "../links";
import { dash } from "./MerchantParts";

/** One row of the identity list: an icon tile, the label, the value. */
function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-t border-divider py-3 first:border-t-0">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-50 text-neutral-700 [&>svg]:size-4.5"
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-fg-muted">{label}</dt>
        <dd className="text-[14.5px] font-medium break-words text-fg">{children}</dd>
      </div>
    </div>
  );
}

/**
 * The cover at its real shape. The server always stores it as 2:1 (up to 1200×600), so a 2:1 frame shows the whole
 * picture: nothing cropped or stretched. It opens full size in a new tab (an admin may need a closer look).
 */
function CoverImage({ url, onRemove }: { url: string | null; onRemove?: () => void }) {
  if (!url) {
    return (
      <div className="m-4 mb-0 flex aspect-2/1 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-neutral-50 text-fg-muted">
        <ImageSquare aria-hidden className="size-7 text-fg-subtle" />
        <span className="text-sm">لا يوجد غلاف</span>
      </div>
    );
  }

  return (
    // The remove button sits beside the link, not inside it (a button can't live in a link)
    <div className="relative m-4 mb-0">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        aria-label="عرض الغلاف بالحجم الكامل"
        className="group/cover relative block aspect-2/1 overflow-hidden rounded-xl ring-1 ring-ink/8 outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <Image src={url} alt="" fill unoptimized className="object-cover" />
        <span className="absolute end-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-medium text-neutral-0 opacity-0 backdrop-blur-sm transition-opacity group-hover/cover:opacity-100 group-focus-visible/cover:opacity-100">
          <ArrowsOut aria-hidden className="size-3.5" />
          عرض بالحجم الكامل
        </span>
      </a>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute start-2 top-2 inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-full bg-surface/90 px-2.5 text-xs font-bold text-danger shadow-card backdrop-blur-sm transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Trash aria-hidden className="size-3.5" />
          إزالة الغلاف
        </button>
      )}
    </div>
  );
}

/**
 * An address, cut at its end when it is too long ("instagram.com/alfurat.resta…"), so the site and the start of the
 * handle stay readable. `Latin` keeps the page direction and would cut the start instead. Lined up with the Arabic.
 */
function LinkText({ children }: { children: string }) {
  return (
    <span dir="ltr" className="block truncate text-end">
      {children}
    </span>
  );
}

const linkIcons: Record<MerchantLink, ReactNode> = {
  instagram: <InstagramLogo />,
  facebook: <FacebookLogo />,
  maps: <MapTrifold />,
};

/**
 * The shop's own links, as the customer app shows them. Each opens in a new tab; only an http(s) address becomes a
 * link (see `safeHref`). An admin who may edit the identity can remove an unsuitable one.
 */
function LinksRow({
  links,
  onRemove,
}: {
  links: AdminMerchantDetail["links"];
  onRemove?: (link: MerchantLink) => void;
}) {
  const items = presentLinks(links);

  return (
    <div className="flex gap-3 border-t border-divider py-3">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-50 text-neutral-700 [&>svg]:size-4.5"
      >
        <LinkSimple />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <dt className="text-xs text-fg-muted">الروابط</dt>
        <dd className="text-[14.5px] font-medium text-fg">
          {items.length === 0 ? (
            "لا توجد روابط"
          ) : (
            <ul className="flex flex-col">
              {items.map(({ key, url, label }) => {
                const href = safeHref(url);
                return (
                  <li key={key} className="flex min-h-8 items-center gap-2">
                    <span aria-hidden className="shrink-0 text-fg-muted [&>svg]:size-4">
                      {linkIcons[key]}
                    </span>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={url}
                        className="min-w-0 rounded-sm text-brand underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus"
                      >
                        <span className="sr-only">{label}: </span>
                        <LinkText>{shortUrl(url)}</LinkText>
                      </a>
                    ) : (
                      <span title={url} className="min-w-0 text-fg">
                        <span className="sr-only">{label}: </span>
                        <LinkText>{url}</LinkText>
                      </span>
                    )}
                    {onRemove && (
                      <IconButton
                        size="sm"
                        label={`إزالة رابط ${label}`}
                        icon={<Trash className="size-4" />}
                        className="ms-auto text-danger hover:bg-danger-soft hover:text-danger"
                        onClick={() => onRemove(key)}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </dd>
      </div>
    </div>
  );
}

type IdentityCardProps = {
  merchant: AdminMerchantDetail;
  onRemoveCover?: () => void;
  onRemoveLink?: (link: MerchantLink) => void;
};

export function IdentityCard({ merchant, onRemoveCover, onRemoveLink }: IdentityCardProps) {
  return (
    <Card className="overflow-hidden">
      <CoverImage url={merchant.cover_url} onRemove={onRemoveCover} />
      <CardHeader icon={<IdentificationCard />} iconTone="neutral" title="بيانات النشاط" />
      <dl className="px-5 py-1">
        <InfoRow icon={<Storefront />} label="النوع">
          {merchant.business_type.name}
        </InfoRow>
        <InfoRow icon={<MapPin />} label="المحافظة والعنوان">
          {merchant.governorate.name}
          {merchant.address && <span className="block text-[13px] font-normal text-fg-muted">{merchant.address}</span>}
        </InfoRow>
        <LinksRow links={merchant.links} onRemove={onRemoveLink} />
        <InfoRow icon={<User />} label="المالك">
          {merchant.owner_name ?? dash}
        </InfoRow>
        <InfoRow icon={<Envelope />} label="البريد">
          {merchant.email ? <Latin>{merchant.email}</Latin> : dash}
        </InfoRow>
        <InfoRow icon={<Phone />} label="الهاتف">
          {merchant.phone ? <Latin>{merchant.phone}</Latin> : dash}
        </InfoRow>
        <InfoRow icon={<Phone />} label="هاتف التواصل">
          {merchant.contact_phone ? <Latin>{merchant.contact_phone}</Latin> : dash}
        </InfoRow>
        <InfoRow icon={<Calendar />} label="تاريخ التسجيل">
          {formatDateTime(merchant.registered_at)}
        </InfoRow>
        <InfoRow icon={<SignIn />} label="آخر دخول">
          {merchant.last_login_at ? formatDateTime(merchant.last_login_at) : "لم يدخل بعد"}
        </InfoRow>
      </dl>
    </Card>
  );
}
