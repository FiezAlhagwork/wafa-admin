import { Gift, PauseCircle, Seal } from "@phosphor-icons/react/ssr";
import { Card, CardHeader, EmptyState } from "@/components/ui";
import type { AdminMerchantDetail, MerchantCard } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";
import { cardStatusLabels } from "../labels";

// Card faces take turns between the dark brand colors (white text passes on all three); a paused card is gray.
const cardFaces = ["bg-brand", "bg-ink", "bg-success"];
const MAX_DOTS = 12;

export function CardsList({
  merchant,
  onSuspendCard,
}: {
  merchant: AdminMerchantDetail;
  onSuspendCard?: (card: MerchantCard) => void;
}) {
  const { cards } = merchant;

  return (
    <Card className="overflow-hidden">
      <CardHeader
        icon={<Seal />}
        iconTone="amber"
        title="بطاقات الولاء"
        description={`العدد: ${formatNumber(cards.length)}`}
      />
      {cards.length === 0 ? (
        <EmptyState className="py-8" icon={<Seal />} title="لا توجد بطاقات" />
      ) : (
        <ul className="grid gap-3.5 p-5 sm:grid-cols-2">
          {cards.map((card, index) => {
            const suspended = card.status !== "active";
            // The stamps a customer must collect, drawn as empty slots; the last one is the gift
            const dots = Math.min(card.stamps_required, MAX_DOTS);
            return (
              <li
                key={card.id}
                className={cn(
                  "flex flex-col gap-3.5 rounded-2xl p-4 text-neutral-0",
                  suspended ? "bg-neutral-600" : cardFaces[index % cardFaces.length],
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[17px] font-black">{card.name}</span>
                  <span className="shrink-0 rounded-full bg-neutral-0/15 px-2.5 py-0.5 text-xs font-bold">
                    {cardStatusLabels[card.status]}
                  </span>
                </div>
                <div aria-hidden className="flex flex-wrap gap-1.5">
                  {Array.from({ length: dots }, (_, dot) =>
                    dot === dots - 1 ? (
                      <span
                        key={dot}
                        className="flex size-6 items-center justify-center rounded-full bg-amber text-ink"
                      >
                        <Gift weight="fill" className="size-3.5" />
                      </span>
                    ) : (
                      <span key={dot} className="size-6 rounded-full border-2 border-neutral-0/45" />
                    ),
                  )}
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13.5px] text-neutral-0/85">
                  <span>
                    {formatNumber(card.stamps_required)} أختام ← {card.reward_description}
                  </span>
                  <span>الزبائن: {formatNumber(card.customers_count)}</span>
                </div>
                {card.suspended_at && (
                  <span className="text-xs text-neutral-0/85">موقوفة منذ {formatDate(card.suspended_at)}</span>
                )}
                {!suspended && onSuspendCard && (
                  <button
                    type="button"
                    onClick={() => onSuspendCard(card)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 self-start rounded-full bg-neutral-0/15 px-3 text-[13px] font-bold transition-colors outline-none hover:bg-neutral-0/25 focus-visible:ring-2 focus-visible:ring-neutral-0"
                  >
                    <PauseCircle aria-hidden className="size-4" />
                    إيقاف البطاقة
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
