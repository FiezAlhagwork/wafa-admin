"use client";

import { Calendar, MapPin, Storefront } from "@phosphor-icons/react/ssr";
import { DetailPage } from "@/components/layout/DetailPage";
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  DetailHero,
  MetaPill,
  MoreLink,
  ProgressBar,
  Skeleton,
  StatusBadge,
  Timeline,
  TimelineItem,
} from "@/components/ui";
import { ApiError } from "@/lib/api/errors";
import { PreviewRow, PreviewSection } from "./PreviewLayout";

const idle = { isFetching: false, refetch: () => undefined };
const failed = { ...idle, data: undefined, isError: true, error: new ApiError(0, "NETWORK_ERROR") };
const loading = { ...idle, data: undefined, isError: false, error: null };

const events = [
  {
    id: 1,
    title: "اشتراك · المتوسطة · 3 أشهر",
    when: "11 نوفمبر 2026 ← 11 فبراير 2027",
    dot: "bg-success ring-success-soft",
  },
  { id: 2, title: "تجربة · المتوسطة", when: "1 نوفمبر 2026 ← 11 نوفمبر 2026", dot: "bg-info ring-info-soft" },
];

/** The parts of a record page: hero, progress, timeline, "view all" link, and the page's loading and error states. */
export function DetailPartsPreview() {
  return (
    <PreviewSection title="DetailHero · ProgressBar · Timeline · MoreLink · DetailPage">
      <DetailHero
        accent="brand"
        avatar={<Avatar name="كافيه الياسمين" seed={101} size="xl" className="shadow-card ring-1 ring-ink/6" />}
        title="كافيه الياسمين"
        badges={<StatusBadge status="TRIAL" />}
        meta={
          <>
            <MetaPill icon={<Storefront />}>كافيه</MetaPill>
            <MetaPill icon={<MapPin />}>دمشق</MetaPill>
            <MetaPill icon={<Calendar />}>مسجّل منذ 6 ديسمبر 2026</MetaPill>
          </>
        }
        actions={<Button variant="secondary">تعديل البيانات</Button>}
      />
      <DetailHero
        accent="teal"
        avatar={<Avatar name="سارة" seed={7} size="xl" className="rounded-full" />}
        title="سارة العمر"
        meta={<MetaPill icon={<Calendar />}>آخر نشاط 10 ديسمبر 2026</MetaPill>}
      />

      <PreviewRow label="شريط">
        <div className="flex w-72 flex-col gap-3">
          <ProgressBar value={0} label="فارغ" />
          <ProgressBar value={42.6} label="مضى من الفترة" />
          <ProgressBar value={5} max={8} label="الأختام" tone="teal" />
          <ProgressBar value={12} max={8} label="أكثر من الحد" tone="teal" />
        </div>
      </PreviewRow>

      <Card className="max-w-xl overflow-hidden">
        <CardHeader title="سجل الفترات" actions={<MoreLink href="/dev/ui">عرض الكل</MoreLink>} />
        <div className="px-5 pt-4 pb-1">
          <Timeline>
            {events.map((event) => (
              <TimelineItem
                key={event.id}
                marker={<span className={`mt-1 size-3 shrink-0 rounded-full ring-4 ${event.dot}`} />}
              >
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4">
                  <span className="font-bold text-fg">{event.title}</span>
                  <span className="text-[13px] text-fg-muted">{event.when}</span>
                </div>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <DetailPage
          back={{ href: "/dev/ui", label: "التجار", onBack: () => undefined }}
          returnLabel="العودة إلى التجار"
          query={loading}
          skeleton={<Skeleton className="h-44 w-full rounded-2xl" />}
        >
          {() => null}
        </DetailPage>
        <DetailPage
          back={{ href: "/dev/ui", label: "التجار" }}
          returnLabel="العودة إلى التجار"
          query={failed}
          skeleton={null}
        >
          {() => null}
        </DetailPage>
      </div>
    </PreviewSection>
  );
}
