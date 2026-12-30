import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { nominationDetails } from "@/lib/nomination-details";
import { summarise } from "@/lib/programs";
import type { SavedRequest } from "@/lib/request-store";
import { ApprovalForm } from "./ApprovalForm";
import { DetailList } from "./DetailList";
import { RejectionNote } from "./RejectionNote";
import { RequestedProgram } from "./RequestedProgram";
import { StatusBadge } from "./StatusBadge";

type Props = { request: SavedRequest; save: React.ComponentProps<typeof ApprovalForm>["save"]; lang: Lang; d: Dictionary };

/** A request as the direct manager sees it: the details, and the decision or the form for it. */
export async function ApprovalView({ request, save, lang, d }: Props) {
  const { program, decision, rejectionReason } = request;
  return (
    <div className="max-w-3xl space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold sm:text-4xl">{d.managerApproval}</h1>
        <StatusBadge status={decision ?? "review"} d={d} />
        <p className="text-lg text-muted">{decision === "approved" ? d.managerDone : decision ? d.managerRejected : d.managerIntro}</p>
      </div>
      <section className="rounded-lg border-t-4 border-gold bg-mist p-5">
        <h2 className="mb-4 text-xl font-bold">{d.participant}</h2>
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
