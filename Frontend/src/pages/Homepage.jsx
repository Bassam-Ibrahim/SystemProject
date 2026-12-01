
import { Link } from 'react-router-dom';

const Icon = ({ name, className = 'h-6 w-6' }) => {
  const icons = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </>
    ),
    package: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
        <path d="m7.5 5.5 9 5" />
      </>
    ),
    handshake: (
      <>
        <path d="m8 12 2 2a2 2 0 0 0 3 0l3-3" />
        <path d="m3 11 4-4 4 1 2-1 5 4" />
        <path d="m2 10 5 8 3-2" />
        <path d="m22 10-5 8-4-3" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
        <path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20" />
        <path d="M8 7h8M8 10h6" />
      </>
    ),
    key: (
      <>
        <circle cx="8" cy="15" r="5" />
        <path d="m11.5 11.5 9-9 2 2-3 3 2 2-3 3-2-2-3.5 3.5" />
      </>
    ),
    bag: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        <path d="M9 12v1M15 12v1" />
      </>
    ),
    phone: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="2" />
        <path d="M11 18h2" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
};

const features = [
  {
    icon: 'search',
    title: 'Smart Item Search',
    description:
      'Search through reported lost and found items and discover possible matches quickly.',
    color: 'cyan',
  },
  {
    icon: 'package',
    title: 'Lost & Found Reports',
    description:
      'Post lost or found belongings with descriptions, categories and photos.',
    color: 'orange',
  },
  {
    icon: 'shield',
    title: 'Verified Ownership',
    description:
      'Submit ownership claims and let administrators review and verify requests.',
    color: 'cyan',
  },
  {
    icon: 'bell',
    title: 'Instant Notifications',
    description:
      'Stay informed about claim updates and important activity on your posts.',
    color: 'orange',
  },
];

const steps = [
  {
    number: '01',
    icon: 'search',
    title: 'Search or Report',
    description:
      'Look for your missing item or report something you have found on campus.',
  },
  {
    number: '02',
    icon: 'shield',
    title: 'Verify Ownership',
    description:
      'Submit a claim with details or evidence so the right owner can be identified.',
  },
  {
    number: '03',
    icon: 'handshake',
    title: 'Reconnect',
    description:
      'Confirm the handover with the other party and bring the item back home.',
  },
];

const categories = [
  { icon: 'phone', name: 'Electronics', color: 'cyan' },
  { icon: 'key', name: 'Keys & Accessories', color: 'orange' },
  { icon: 'book', name: 'Books & Notes', color: 'cyan' },
  { icon: 'bag', name: 'Bags & Personal Items', color: 'orange' },
];

function BrandMark() {
  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f4c5c] text-white shadow-lg shadow-[#0f4c5c]/20">
      <Icon name="location" className="h-6 w-6" />
    </div>
  );
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      <div className="absolute inset-[8%] rounded-full border border-[#0f7182]/15 dark:border-[#72c4d3]/15" />

      <div className="absolute inset-[17%] rounded-full border border-dashed border-[#0f7182]/20 dark:border-[#72c4d3]/20" />

      <div className="absolute left-1/2 top-1/2 h-[65%] w-[65%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0f7182]/5 blur-3xl dark:bg-[#0f7182]/10" />

      {/* Central illustration */}
      <div className="absolute left-1/2 top-1/2 flex h-[54%] w-[54%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[34%] border border-slate-200 bg-white shadow-2xl shadow-[#0f4c5c]/10 dark:border-[#31515a] dark:bg-[#17343d]">
        <div className="relative flex h-[75%] w-[75%] items-center justify-center rounded-full border border-[#0f7182]/15 bg-white dark:border-[#72c4d3]/15 dark:bg-[#10272e]">
          <div className="absolute inset-[12%] rounded-full border border-dashed border-[#0f7182]/25 dark:border-[#72c4d3]/30" />

          <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#0f4c5c] text-white shadow-xl shadow-[#0f4c5c]/20 sm:h-28 sm:w-28">
            <Icon name="location" className="h-14 w-14" />

            <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-[#f0a34a] text-[#17343d] dark:border-[#17343d]">
              <Icon name="check" className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>

      {/* Phone */}
      <div className="absolute left-[4%] top-[17%] flex h-[19%] w-[19%] rotate-[-12deg] items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-xl shadow-[#0f4c5c]/10 dark:border-[#36545c] dark:bg-[#1c3840]">
        <Icon name="phone" className="h-10 w-10 text-[#0f7182] dark:text-[#72c4d3]" />
        <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full border-2 border-white bg-[#f0a34a] dark:border-[#1c3840]" />
      </div>

      {/* Keys */}
      <div className="absolute right-[6%] top-[13%] flex h-[17%] w-[17%] rotate-[12deg] items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-xl shadow-[#0f4c5c]/10 dark:border-[#36545c] dark:bg-[#1c3840]">
        <Icon name="key" className="h-9 w-9 text-[#e29a3e]" />
      </div>

      {/* Book */}
      <div className="absolute bottom-[15%] left-[8%] flex h-[19%] w-[19%] rotate-[9deg] items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-xl shadow-[#0f4c5c]/10 dark:border-[#36545c] dark:bg-[#1c3840]">
        <Icon name="book" className="h-10 w-10 text-[#0f7182] dark:text-[#72c4d3]" />
      </div>

      {/* Bag */}
      <div className="absolute bottom-[12%] right-[7%] flex h-[20%] w-[20%] rotate-[-10deg] items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-xl shadow-[#0f4c5c]/10 dark:border-[#36545c] dark:bg-[#1c3840]">
        <Icon name="bag" className="h-10 w-10 text-[#e29a3e]" />
      </div>

      {/* Match card */}
      <div className="absolute left-0 top-[48%] flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-xl dark:border-[#36545c] dark:bg-[#1c3840]">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
          <Icon name="check" className="h-4 w-4" />
        </span>

        <div>
          <p className="text-[10px] font-bold text-slate-800 dark:text-white">
            Item matched
          </p>
          <p className="text-[9px] text-slate-600 dark:text-slate-400">
            Possible match found
          </p>
        </div>
      </div>

      {/* Notification card */}
      <div className="absolute bottom-[3%] right-0 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-xl dark:border-[#36545c] dark:bg-[#1c3840]">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fff1df] text-[#d58a2e] dark:bg-[#e9a34b]/15 dark:text-[#f0a34a]">
          <Icon name="bell" className="h-4 w-4" />
        </span>

        <div>
          <p className="text-[10px] font-bold text-slate-800 dark:text-white">
            New notification
          </p>
          <p className="text-[9px] text-slate-600 dark:text-slate-400">
            Claim update received
          </p>
        </div>
      </div>

      <span className="absolute left-[27%] top-[8%] h-3 w-3 rounded-full bg-[#f0a34a]" />
      <span className="absolute right-[22%] bottom-[34%] h-2.5 w-2.5 rounded-full bg-[#0f7182] dark:bg-[#72c4d3]" />
      <span className="absolute left-[17%] bottom-[31%] h-2 w-2 rounded-full bg-[#f0a34a]" />
    </div>
  );
}

export default function Homepage() {
  return (
    <div className="homepage-page min-h-screen overflow-hidden bg-white text-[#0c3f4d] transition-colors duration-300 dark:bg-[#0b1b20] dark:text-[#e8f1f2]">

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-white dark:bg-[#0b1b20]">
        <div className="pointer-events-none absolute -left-40 top-0 h-[450px] w-[450px] rounded-full bg-[#0f7182]/5 blur-[100px] dark:bg-[#0f7182]/15" />

        <div className="pointer-events-none absolute -right-40 bottom-0 h-[450px] w-[450px] rounded-full bg-[#f0a34a]/5 blur-[100px] dark:bg-[#f0a34a]/10" />

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-8 px-6 py-16 sm:px-10 lg:grid-cols-2 lg:gap-4 lg:px-12 lg:py-20">

          {/* Left Content */}
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#0f7182]/20 bg-[#f0fafa] px-4 py-2 text-xs font-bold tracking-[0.16em] text-[#0f7182] shadow-sm dark:border-[#72c4d3]/20 dark:bg-[#15343d] dark:text-[#72c4d3]">
              <Icon name="sparkles" className="h-4 w-4" />
              YOUR CAMPUS, CONNECTED
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight text-[#0c3f4d] sm:text-6xl lg:text-7xl dark:text-[#f2f7f8]">
              Lost Something?
              <span className="mt-2 block text-[#0f7182] dark:text-[#72c4d3]">
                Let's Bring It
                <span className="text-[#f0a34a]"> Back.</span>
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">
              A smarter way to report lost items, discover found belongings,
              and reconnect people across campus. Your missing item might be
              closer than you think.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#0f4c5c] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0f4c5c]/20 transition hover:-translate-y-1 hover:bg-[#0c3f4d] dark:bg-[#167487] dark:hover:bg-[#1b879c]"
              >
                Get Started
                <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-[#0c3f4d] transition hover:-translate-y-1 hover:border-[#0f7182] dark:border-[#72c4d3]/25 dark:bg-[#15343d] dark:text-[#e8f1f2] dark:hover:border-[#72c4d3]"
              >
                How It Works
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-2">
                <Icon name="check" className="h-4 w-4 text-emerald-500" />
                Easy item reporting
              </span>

              <span className="inline-flex items-center gap-2">
                <Icon name="check" className="h-4 w-4 text-emerald-500" />
                Verified claims
              </span>

              <span className="inline-flex items-center gap-2">
                <Icon name="check" className="h-4 w-4 text-emerald-500" />
                Campus community
              </span>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative mx-auto w-full max-w-[580px]">
            <HeroIllustration />
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <div className="h-px bg-gradient-to-r from-transparent via-[#0f7182]/20 to-transparent dark:via-[#72c4d3]/20" />
        </div>
      </section>

      {/* QUICK FEATURES */}
      <section className="bg-white px-6 py-14 sm:px-10 lg:px-12 dark:bg-[#0b1b20]">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:grid-cols-3 sm:p-9 dark:border-[#72c4d3]/10 dark:bg-[#10272e]">

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e2f1f2] text-[#0f7182] dark:bg-[#72c4d3]/10 dark:text-[#72c4d3]">
              <Icon name="search" className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-[#0c3f4d] dark:text-white">Find what is lost</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Search campus reports</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff0df] text-[#d58a2e] dark:bg-[#e9a34b]/10 dark:text-[#f0a34a]">
              <Icon name="package" className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-[#0c3f4d] dark:text-white">Help someone find it</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Report found belongings</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
              <Icon name="handshake" className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-[#0c3f4d] dark:text-white">Make the connection</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Return items to their owners</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 bg-white py-20 dark:bg-[#10272e]/60">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-[#0f7182] dark:text-[#72c4d3]">
              MADE FOR CAMPUS LIFE
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0c3f4d] sm:text-4xl dark:text-white">
              Everything you need to
              <span className="text-[#0f7182] dark:text-[#72c4d3]">
                {' '}find your way back.
              </span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-400">
              Simple tools that make reporting, finding and returning belongings easier for everyone.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-[#0f4c5c]/10 dark:border-[#72c4d3]/10 dark:bg-[#15343d]"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    feature.color === 'orange'
                      ? 'bg-[#fff0df] text-[#d58a2e] dark:bg-[#e9a34b]/10 dark:text-[#f0a34a]'
                      : 'bg-[#e2f1f2] text-[#0f7182] dark:bg-[#72c4d3]/10 dark:text-[#72c4d3]'
                  }`}
                >
                  <Icon name={feature.icon} className="h-7 w-7" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#0c3f4d] dark:text-white">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-white py-20 dark:bg-[#0b1b20]">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-[#0f7182] dark:text-[#72c4d3]">
                WHAT CAN YOU FIND?
              </p>

              <h2 className="mt-3 text-3xl font-extrabold text-[#0c3f4d] dark:text-white">
                Explore item categories
              </h2>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                From everyday essentials to important belongings.
              </p>
            </div>

            <Link
              to="/items"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0f7182] transition hover:gap-3 dark:text-[#72c4d3]"
            >
              Explore items
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                to="/items"
                key={category.name}
                className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#0f7182]/40 hover:shadow-lg dark:border-[#72c4d3]/10 dark:bg-[#15343d] dark:hover:border-[#72c4d3]/40"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl transition group-hover:scale-110 ${
                    category.color === 'orange'
                      ? 'bg-[#fff0df] text-[#d58a2e] dark:bg-[#e9a34b]/10 dark:text-[#f0a34a]'
                      : 'bg-[#e2f1f2] text-[#0f7182] dark:bg-[#72c4d3]/10 dark:text-[#72c4d3]'
                  }`}
                >
                  <Icon name={category.icon} className="h-7 w-7" />
                </div>

                <h3 className="mt-4 text-sm font-bold text-[#0c3f4d] dark:text-white">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-20 bg-white py-20 dark:bg-[#10272e]">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-[#0f7182] dark:text-[#72c4d3]">
              THREE SIMPLE STEPS
            </p>

            <h2 className="mt-4 text-3xl font-extrabold text-[#0c3f4d] sm:text-4xl dark:text-white">
              From lost to found.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">
              Getting belongings back should be simple. We make the process clear from start to finish.
            </p>
          </div>

          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative rounded-2xl border border-slate-100 bg-white p-7 shadow-sm dark:border-[#294750] dark:bg-[#15343d]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold tracking-widest text-[#0f7182] dark:text-[#72c4d3]">
                    STEP {step.number}
                  </span>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e2f1f2] text-[#0f7182] dark:bg-[#72c4d3]/10 dark:text-[#72c4d3]">
                    <Icon name={step.icon} className="h-6 w-6" />
                  </div>
                </div>

                <h3 className="mt-7 text-xl font-bold text-[#0c3f4d] dark:text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="absolute -right-4 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-100 bg-white text-[#0f7182] shadow-sm lg:flex dark:border-[#72c4d3]/20 dark:bg-[#15343d] dark:text-[#72c4d3]">
                    <Icon name="arrow" className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-white px-6 py-20 sm:px-10 lg:px-12 dark:bg-[#0b1b20]">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-slate-200 bg-white px-7 py-14 text-center shadow-xl shadow-[#0f4c5c]/5 sm:px-12 sm:py-16 dark:border-[#294750] dark:bg-[#153b45] dark:shadow-none">
          <div className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full border-[40px] border-[#0f7182]/5 dark:border-white/5" />

          <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#72c4d3]/5 blur-2xl dark:bg-[#72c4d3]/10" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e2f1f2] text-[#0f7182] dark:bg-white/10 dark:text-[#f0a34a]">
              <Icon name="sparkles" className="h-7 w-7" />
            </div>

            <h2 className="mt-6 text-3xl font-extrabold text-[#0c3f4d] sm:text-4xl dark:text-white">
              Every lost item deserves
              <span className="block text-[#0f7182] dark:text-[#72c4d3]">
                a way back home.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base dark:text-white/70">
              Join your campus community and help make lost and found a little easier for everyone.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#0f4c5c] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#0c3f4d] dark:bg-[#f0a34a] dark:text-[#17343d] dark:hover:bg-[#ffb65f]"
              >
                Join the Community
                <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-bold text-[#0c3f4d] transition hover:bg-slate-50 dark:border-white/25 dark:text-white dark:hover:bg-white/10"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-100 bg-white dark:border-[#72c4d3]/10 dark:bg-[#0b1b20]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row sm:px-10 lg:px-12">
          <div className="flex items-center gap-3">
            <BrandMark />

            <div>
              <p className="font-bold text-[#0c3f4d] dark:text-white">
                Campus Lost & Found
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                Bringing lost items back to their owners.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <a href="#features" className="transition hover:text-[#0f7182] dark:hover:text-[#72c4d3]">
              Features
            </a>

            <a href="#how-it-works" className="transition hover:text-[#0f7182] dark:hover:text-[#72c4d3]">
              How It Works
            </a>

            <Link to="/login" className="transition hover:text-[#0f7182] dark:hover:text-[#72c4d3]">
              Login
            </Link>

            <Link to="/register" className="transition hover:text-[#0f7182] dark:hover:text-[#72c4d3]">
              Register
            </Link>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} Campus Lost & Found
          </p>
        </div>
      </footer>
    </div>
  );
}
