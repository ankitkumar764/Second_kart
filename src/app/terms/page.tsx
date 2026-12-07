import Link from "next/link";

export const metadata = {
  title: "Terms of Use | SecondCart",
  description: "Rules for using the SecondCart campus marketplace.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F5F5F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-5">
        <Link
          href="/"
          className="text-xs text-[#777777] hover:text-[#171717] transition-colors inline-flex items-center gap-1.5"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-3.5 h-3.5"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to Marketplace
        </Link>

        <article className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 shadow-xs space-y-5">
          <header className="border-b border-[#E5E5E5] pb-4">
            <h1 className="text-2xl font-bold text-[#171717] tracking-tight">
              Terms of Use
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Last updated: {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Using SecondCart
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              SecondCart is a student-to-student marketplace for second-hand
              items. By creating an account you agree to provide accurate
              information and to treat other students respectfully.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Listings
            </h2>
            <ul className="text-xs text-[#777777] leading-relaxed list-disc pl-5 space-y-1.5">
              <li>Only list items you own and have the right to sell.</li>
              <li>Describe the condition honestly and use real photos of the item.</li>
              <li>Prohibited items include weapons, drugs, stolen goods, fake products and anything illegal.</li>
              <li>We may remove listings that break these rules.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Exchanges & payments
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              Deals are made directly between buyers and sellers. Always meet
              in a public campus location, inspect the item first, and never
              pay in advance to strangers. SecondCart is not a party to your
              transaction and does not handle payments.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Accounts
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              Keep your password private. You are responsible for activity
              under your account. We may suspend accounts that spam, scam or
              harass others.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Liability
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              The marketplace is provided as-is. We do not guarantee the
              quality, safety or legality of items listed by other users.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
