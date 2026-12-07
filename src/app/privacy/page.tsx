import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | SecondCart",
  description: "How SecondCart handles your data.",
};

export default function PrivacyPage() {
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
              Privacy Policy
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
              What we store
            </h2>
            <ul className="text-xs text-[#777777] leading-relaxed list-disc pl-5 space-y-1.5">
              <li>Your name, email and a securely hashed password (we never store plain passwords).</li>
              <li>Listings you create, including images uploaded to our image host.</li>
              <li>Purchase requests, including the listing and price at the time of the request and its exchange status.</li>
              <li>Your wishlist and recently viewed history so we can show them back to you.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              How we use it
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              We use your data only to run the marketplace: authenticating you,
              showing your listings, saving your wishlist and history, and
              managing purchase requests between buyers and sellers. We do not
              sell your data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Cookies
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              We use one HTTP-only cookie to keep you logged in. It expires
              after 7 days or when you log out.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Your choices
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              You can clear your recently viewed history at any time, remove
              wishlist items, and delete your listings from the My Listings
              dashboard. A buyer&apos;s and seller&apos;s email addresses are
              shared with each other after a request is accepted so they can
              coordinate the exchange.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[#171717]">
              Contact
            </h2>
            <p className="text-xs text-[#777777] leading-relaxed">
              Questions about your data? Reach out through the contact option
              on any of your listings.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
