import type { Dictionary } from "@/lib/dictionary";
import { SignInBox } from "./SignInBox";

type Props = {
  /** The page to open afterwards */
  next: string;
  /** The visitor chose a page that needs an account */
  asked: boolean;
  /** The visitor has just deleted their account */
  deleted: boolean;
  d: Dictionary;
};

/** Signing in and making an account, on the home page. */
export function AccountPanel({ next, asked, deleted, d }: Props) {
  return (
    <section
      id="account"
      aria-labelledby="account-title"
      className="mx-auto w-full max-w-lg min-w-0 scroll-mt-4 rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 id="account-title" className="text-2xl font-bold">{d.signInTitle}</h2>
      <p className="mt-1 mb-5 text-muted">{d.signInText}</p>
      {deleted && (
        <p role="status" className="mb-5 rounded-md border border-[#2f6b45] bg-[#eef6f0] px-4 py-3 font-semibold text-[#24543a]">
          {d.accountDeleted}
        </p>
      )}
      {asked && <p role="status" className="mb-5 font-semibold text-gold-dark">{d.signInFirst}</p>}
      <SignInBox next={next} d={d} />
    </section>
  );
}
