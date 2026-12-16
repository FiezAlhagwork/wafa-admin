"use client";

import {
  CancelDeletionDialog,
  ScheduleMerchantDeletionDialog,
} from "@/features/deletion-requests/components/DeletionDialogs";
import type { MerchantCard, MerchantLink } from "@/lib/api/types";
import { EditIdentityDialog } from "./EditIdentityDialog";
import { ExtendTrialDialog } from "./ExtendTrialDialog";
import type { DialogProps } from "./merchant-actions";
import {
  ReactivateMerchantDialog,
  RemoveCoverDialog,
  RemoveLinkDialog,
  SuspendCardDialog,
  SuspendMerchantDialog,
} from "./MerchantStatusDialogs";

/** What the merchant page can ask for. One dialog at a time, mounted only while open. */
export type MerchantAction =
  | { type: "edit" }
  | { type: "extend" }
  | { type: "suspend" }
  | { type: "reactivate" }
  | { type: "remove-cover" }
  | { type: "remove-link"; link: MerchantLink }
  | { type: "delete" }
  | { type: "cancel-deletion" }
  | { type: "suspend-card"; card: MerchantCard };

/** The open action's dialog, or nothing. */
export function MerchantActionDialog({ action, ...props }: DialogProps & { action: MerchantAction | null }) {
  switch (action?.type) {
    case "edit":
      return <EditIdentityDialog {...props} />;
    case "extend":
      return <ExtendTrialDialog {...props} />;
    case "suspend":
      return <SuspendMerchantDialog {...props} />;
    case "reactivate":
      return <ReactivateMerchantDialog {...props} />;
    case "remove-cover":
      return <RemoveCoverDialog {...props} />;
    case "delete":
      return <ScheduleMerchantDeletionDialog {...props} />;
    case "cancel-deletion":
      return props.merchant.deletion ? (
        <CancelDeletionDialog
          requestId={props.merchant.deletion.id}
          name={props.merchant.business_name}
          onClose={props.onClose}
        />
      ) : null;
    case "remove-link":
      return <RemoveLinkDialog {...props} link={action.link} />;
    case "suspend-card":
      return <SuspendCardDialog {...props} card={action.card} />;
    default:
      return null;
  }
}
