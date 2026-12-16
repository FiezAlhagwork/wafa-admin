"use client";

import { useState, type FormEvent } from "react";
import {
  ActivationSection,
  Button,
  Card,
  CharCounter,
  DetailList,
  DetailRow,
  Field,
  FormDialog,
  InlineEditForm,
  Input,
  Textarea,
  toast,
} from "@/components/ui";
import { useConfirmAction } from "@/lib/hooks/useConfirmAction";
import { PreviewRow, PreviewSection } from "./PreviewLayout";

const NOTE_MAX = 60;

/** Fakes a save: spins for a moment, then succeeds (or fails, to show the error next to the field). */
function useFakeSave() {
  const [pending, setPending] = useState(false);
  const run = (onDone: () => void) => {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      onDone();
    }, 900);
  };
  return { pending, run };
}

function FormDialogDemo({ onClose }: { onClose: () => void }) {
  const save = useFakeSave();
  const confirm = useConfirmAction<"deactivate" | "reactivate">();
  const [active, setActive] = useState(true);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (note.trim() === "") return setError("اكتب الملاحظة");
    save.run(() => {
      toast.success("تم الحفظ");
      onClose();
    });
  };

  return (
    <FormDialog title="تعديل باقة الأساسية" busy={save.pending} submitLabel="حفظ" onSubmit={submit} onClose={onClose}>
      <Field
        label="ملاحظة"
        required
        error={error}
        disabled={save.pending}
        hint={
          <CharCounter length={note.length} max={NOTE_MAX}>
            اتركها فارغة لترى الخطأ.
          </CharCounter>
        }
      >
        <Textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      <ActivationSection
        active={active}
        busy={save.pending}
        pending={save.pending}
        confirm={confirm}
        onConfirm={(next) =>
          save.run(() => {
            setActive(next);
            confirm.close();
          })
        }
        deactivate={{
          heading: "تعطيل الباقة",
          text: "تختفي من التطبيق، ويبقى المشتركون الحاليون عليها.",
          button: "تعطيل الباقة",
          confirmTitle: "تعطيل هذه الباقة؟",
          confirmDescription: "«الأساسية» لن تظهر للاشتراكات الجديدة.",
        }}
        reactivate={{
          heading: "الباقة معطّلة",
          text: "لا تظهر للتجار حتى تُعيد تفعيلها.",
          button: "إعادة التفعيل",
          confirmTitle: "إعادة تفعيل هذه الباقة؟",
        }}
      />
    </FormDialog>
  );
}

function InlineEditDemo() {
  const save = useFakeSave();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("14");

  return (
    <Card className="max-w-md">
      {editing ? (
        <InlineEditForm
          saving={save.pending}
          onSubmit={(event) => {
            event.preventDefault();
            save.run(() => setEditing(false));
          }}
          onCancel={() => setEditing(false)}
          className="flex flex-col gap-4 p-5"
        >
          <Field label="التجربة المجانية (أيام)" disabled={save.pending}>
            <Input dir="ltr" autoFocus value={value} onChange={(event) => setValue(event.target.value)} />
          </Field>
        </InlineEditForm>
      ) : (
        <div className="flex items-center justify-between p-5">
          <span className="text-sm">التجربة المجانية: {value} يوماً</span>
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
            تعديل
          </Button>
        </div>
      )}
    </Card>
  );
}

export function DialogPartsPreview() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <PreviewSection title="FormDialog · ActivationSection · CharCounter">
        <PreviewRow label="نافذة">
          <Button onClick={() => setOpen(true)}>افتح نموذجاً</Button>
        </PreviewRow>
        {open && <FormDialogDemo onClose={() => setOpen(false)} />}
      </PreviewSection>

      <PreviewSection title="InlineEditForm (Esc يلغي)">
        <InlineEditDemo />
      </PreviewSection>

      <PreviewSection title="DetailList · DetailRow">
        <DetailList className="max-w-md">
          <DetailRow label="الباقة">الأساسية · شهر</DetailRow>
          <DetailRow label="رقم المرجع">SC-7Q4M-21</DetailRow>
          <DetailRow label="راجعها">—</DetailRow>
        </DetailList>
      </PreviewSection>
    </>
  );
}
