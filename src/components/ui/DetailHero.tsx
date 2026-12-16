import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "./Card";

const accents = { brand: "bg-brand", teal: "bg-teal" };

type DetailHeroProps = {
  /** The thin line on top: the record's color (a merchant is brand, a customer teal). */
  accent: keyof typeof accents;
  /** Usually an `Avatar` at size `xl`. */
  avatar: ReactNode;
  title: ReactNode;
  /** Beside the title: the state and anything said about it. */
  badges?: ReactNode;
  /** The facts under the title, as `MetaPill`s. */
  meta: ReactNode;
  actions?: ReactNode;
  /** Under the hero row, inside the card (e.g. headline figures). */
  children?: ReactNode;
};

/** The top of a record page: face, name, state, facts and actions. */
export function DetailHero({ accent, avatar, title, badges, meta, actions, children }: DetailHeroProps) {
  return (
    <Card className="overflow-hidden">
      {/* A thin colored line gives the page its identity without a heavy banner */}
      <div aria-hidden className={cn("h-1.5", accents[accent])} />
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        {avatar}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="text-2xl font-black text-fg sm:text-[28px]">{title}</h1>
            {badges}
          </div>
          <div className="flex flex-wrap gap-2">{meta}</div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2 sm:self-start">{actions}</div>}
      </div>
      {children}
    </Card>
  );
}
