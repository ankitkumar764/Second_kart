import Link from "next/link";

export const metadata = {
  title: "How It Works | SecondCart",
  description:
    "Learn how buying and selling second-hand essentials works on your campus marketplace.",
};

const BUYER_STEPS = [
  {
    title: "Browse & filter",
    description:
      "Explore listings by category, price, condition or campus location. Use search to find exactly what you need.",
  },
  {
    title: "Save what you like",
    description:
      "Tap the heart icon to add items to your wishlist, and revisit anything from Recently Viewed.",
  },
  {
    title: "Send a purchase request",
    description:
      "Request the item from its listing. The seller can accept or decline, and you can track the request in Orders.",
  },
  {
    title: "Meet, inspect & exchange",
    description:
      "After acceptance, agree on a public campus pickup. Inspect the item and arrange payment directly with the seller.",
  },
];

const SELLER_STEPS = [
  {
    title: "Create your account",
    description:
      "Sign up with your email so buyers know who they are dealing with.",
  },
  {
    title: "List your item",
    description:
      "Add photos, a clear title, price, condition and your campus location. Good photos sell faster.",
  },
  {
    title: "Respond to buyers",
    description:
      "Review incoming requests in Orders. Accept one to reserve your item, or decline requests you cannot fulfil.",
  },
  {
    title: "Complete the exchange",
    description:
      "Coordinate a public pickup, receive payment directly, then mark the exchange complete in Orders.",
  },
];

function StepList({
  steps,
  accent,
}: {
  steps: { title: string; description: string }[];
  accent: string;
}) {
  return (
    <ol className="space-y-5">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4">
          <span
            className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${accent}`}
          >
            {index + 1}
          </span>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#171717]">
              {step.title}
            </h3>
            <p className="text-xs text-[#777777] leading-relaxed">
              {step.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorksPage() {
  return (
    <main className="min-h-screen bg-[#F5F5F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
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
        </div>

        <div className="border-b border-[#E5E5E5] pb-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            How SecondCart Works
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] mt-1">
            Buy, sell and reuse student essentials within your campus
            community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="bg-white border border-[#E5E5E5] rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#171717]">For Buyers</h2>
            </div>
            <StepList
              steps={BUYER_STEPS}
              accent="bg-[#171717] text-white"
            />
          </section>

          <section className="bg-white border border-[#E5E5E5] rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#171717]">For Sellers</h2>
            </div>
            <StepList
              steps={SELLER_STEPS}
              accent="bg-emerald-50 text-emerald-700 border border-emerald-200"
            />
          </section>
        </div>

        <section className="bg-white border border-[#E5E5E5] rounded-xl p-6 shadow-xs space-y-3">
          <h2 className="text-base font-semibold text-[#171717]">
            Stay safe on campus
          </h2>
          <ul className="text-xs text-[#777777] space-y-2 list-disc pl-5 leading-relaxed">
            <li>Meet in public, well-lit campus locations like libraries or hostel common areas.</li>
            <li>Inspect the item carefully before paying.</li>
            <li>Never share OTPs, bank passwords or transfer money before seeing the item.</li>
            <li>Prefer in-person exchanges over shipping for high-value items.</li>
          </ul>
        </section>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-[#171717] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-md transition-colors"
          >
            Start Browsing
          </Link>
          <Link
            href="/sell"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-white border border-[#E5E5E5] hover:bg-[#F5F5F5] text-[#171717] text-xs sm:text-sm font-semibold rounded-md transition-colors"
          >
            Sell an Item
          </Link>
        </div>
      </div>
    </main>
  );
}
