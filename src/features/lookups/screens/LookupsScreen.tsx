"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Plus, Shapes } from "@phosphor-icons/react/ssr";
import { Button, Card, EmptyState, QueryError, Tabs } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import type { AdminLookup } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { useUrlParam } from "@/lib/hooks/useUrlState";
import { IconsGrid, LookupGridSkeleton, TypesGrid } from "../components/LookupGrids";
import { useLookups } from "../hooks";
import { kindText, lookupKinds, parseKind, type LookupKind } from "../kinds";

const LookupFormDialog = dynamic(() => import("../components/LookupFormDialog").then((m) => m.LookupFormDialog));

/**
 * What merchants pick from in the apps: the business types (at sign-up) and the card icons (when making a card).
 * The tab lives in the URL (`?tab=icons`), so a view can be saved and shared. No pagination: a few dozen at most.
 */
export function LookupsScreen() {
  const [tab, setTab] = useUrlParam("tab");
  const kind = parseKind(tab);
  const text = kindText[kind];

  const [editing, setEditing] = useState<"new" | AdminLookup | null>(null);
  // Both lists load, so each tab can show its count
  const types = useLookups("types");
  const icons = useLookups("icons");
  const query = kind === "types" ? types : icons;
  const counts: Record<LookupKind, number | undefined> = { types: types.data?.length, icons: icons.data?.length };

  // The first tab is the default, so its URL stays clean
  const changeKind = (next: LookupKind) => setTab(next === "types" ? "" : next);

  const addButton = (
    <Button variant="accent" icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing("new")}>
      {text.add}
    </Button>
  );

  let body;
  if (query.isPending) {
    body = <LookupGridSkeleton kind={kind} />;
  } else if (query.data === undefined) {
    body = (
      <QueryError query={query} />
    );
  } else if (query.data.length === 0) {
    body = (
      <Card>
        <EmptyState icon={<Shapes />} title={text.empty.title} description={text.empty.description} action={addButton} />
      </Card>
    );
  } else {
    body =
      kind === "types" ? (
        <TypesGrid items={query.data} onOpen={setEditing} />
      ) : (
        <IconsGrid items={query.data} onOpen={setEditing} />
      );
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="الأنواع والأيقونات"
        description="ما يختار منه التاجر في التطبيق: نوع نشاطه عند التسجيل، وأيقونة بطاقته عند إنشائها."
        actions={addButton}
      />
      <Tabs
        label="القائمة"
        value={kind}
        onValueChange={changeKind}
        items={lookupKinds.map((value) => ({
          value,
          label: (
            <>
              {kindText[value].tab}
              {counts[value] !== undefined && (
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-bold text-fg-muted tabular-nums">
                  {formatNumber(counts[value])}
                </span>
              )}
            </>
          ),
        }))}
      />
      {body}
      {editing !== null && (
        // Keyed by entry so opening another one starts from its own values
        <LookupFormDialog
          key={`${kind}-${editing === "new" ? "new" : editing.id}`}
          kind={kind}
          target={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
