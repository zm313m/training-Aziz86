import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { nominationDetails } from "@/lib/nomination-details";
import { summarise } from "@/lib/programs";
import type { SavedRequest } from "@/lib/request-store";
import { Avatar } from "./Avatar";
import { ApprovalForm } from "./ApprovalForm";
import { DetailList } from "./DetailList";
import { RejectionNote } from "./RejectionNote";
import { RequestedProgram } from "./RequestedProgram";
import { StatusBadge } from "./StatusBadge";

type Props = { request: SavedRequest; /** The participant's photo, or null for the first letter. Left out for requests sent by link. */ photo?: string | null; save: React.ComponentProps<typeof ApprovalForm>["save"]; lang: Lang; d: Dictionary };

/** A request as the direct manager sees it: the details, and the decision or the form for it. */
export async function ApprovalView({ request, photo, save, lang, d }: Props) {
  const { program, decision, rejectionReason } = request;
  return (
    <div className="max-w-3xl space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold sm:text-4xl">{d.managerApproval}</h1>
        <StatusBadge status={decision ?? "review"} d={d} />
        <p className="text-lg text-muted">{decision === "approved" ? d.managerDone : decision ? d.managerRejected : d.managerIntro}</p>
      </div>
      <section className="rounded-lg border-t-4 border-gold bg-mist p-5">
        <div className="mb-4 flex items-center gap-4">
          {photo !== undefined && <Avatar name={request.fullName} src={photo ?? undefined} className="size-20 text-3xl" />}
          <h2 className="text-xl font-bold">{d.participant}</h2>
        </div>
        <DetailList items={await nominationDetails(request, lang, d)} />
      </section>
      {rejectionReason && <RejectionNote reason={rejectionReason} d={d} />}
      {decision ? (
        <section>
          <h2 className="mb-3 text-xl font-bold">{d.requestedProgram}</h2>
          <RequestedProgram program={program} decision={decision} lang={lang} d={d} />
        </section>
      ) : (
        <ApprovalForm save={save} program={summarise(program)} lang={lang} d={d} />
      )}
    </div>
  );
}
