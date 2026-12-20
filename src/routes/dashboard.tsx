import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Compass,
  FileText,
  LayoutGrid,
  Search,
  Sparkles,
  Wallet,
  Award,
  type LucideIcon,
} from "lucide-react";
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { MatchRing, Stamp, Wordmark } from "@/components/firstearn/brand";
import { CompanyMark, GigTicket, SkillTag } from "@/components/firstearn/gig-ticket";
import { categories, formatRupees, gigs, type Gig } from "@/data/gigs";
import { cn } from "@/lib/utils";

type DashboardSearch = { q?: string; cat?: string; first?: boolean };

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): DashboardSearch => {
    const q = search["q"];
    const cat = search["cat"];
    const first = search["first"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof cat === "string" && cat ? { cat } : {}),
      ...(first === true || first === "true" ? { first: true } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Overview — FirstEarn student dashboard" },
      {
        name: "description",
        content:
          "Riya's FirstEarn workspace: total earnings, verified skills and the gigs that match what she has proven.",
      },
      { property: "og:title", content: "Overview — FirstEarn student dashboard" },
      {
        property: "og:description",
        content: "Track your first earnings, see your verified skills and apply to gigs that match you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const sections: Array<{ label: string; icon: LucideIcon; ready: boolean }> = [
  { label: "Overview", icon: LayoutGrid, ready: true },
  { label: "Explore Gigs", icon: Compass, ready: false },
  { label: "My Skills", icon: Award, ready: false },
  { label: "Applications", icon: FileText, ready: false },
  { label: "Earnings", icon: Wallet, ready: false },
];

const notReady = (label: string) =>
  toast(`${label} isn't part of this preview`, {
    description: "Only Overview is designed for now.",
  });

function Dashboard() {
  const [applied, setApplied] = useState<ReadonlySet<string>>(new Set());

  const apply = (gig: Gig) => {
    if (applied.has(gig.id)) return;
    setApplied((current) => new Set(current).add(gig.id));
    toast(`Application sent to ${gig.company}`, {
      description: `${gig.title} · ${formatRupees(gig.pay)}`,
    });
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <Sidebar />

      <div className="min-w-0 pb-28 lg:pb-16">
        <MobileBar />
        <main className="mx-auto max-w-[76rem] px-5 pt-8 sm:px-8 lg:px-12 lg:pt-12">
          <Greeting />

          <div className="mt-10 grid gap-6 xl:grid-cols-12">
            <EarningsCard />
            <SkillIdentity />
          </div>

          <PerfectMatch applied={applied} onApply={apply} />
          <Discovery applied={applied} onApply={apply} />
        </main>
      </div>

      <MobileTabs />
    </div>
  );
}

/* ------------------------------- Navigation ------------------------------- */

function Sidebar() {
  return (
    <aside className="ink-dots sticky top-0 hidden h-screen flex-col bg-sidebar p-6 text-sidebar-foreground lg:flex">
      <Link to="/" aria-label="FirstEarn home">
        <Wordmark inverted />
      </Link>

      <nav aria-label="Dashboard" className="mt-12">
        <p className="eyebrow px-3 text-sidebar-foreground/45">Workspace</p>
        <ul className="mt-3 space-y-1">
          {sections.map(({ label, icon: Icon, ready }) => (
            <li key={label}>
              {ready ? (
                <Link
                  to="/dashboard"
                  aria-current="page"
                  className="flex h-11 items-center gap-3 rounded-xl bg-sidebar-primary px-3 text-sm font-semibold text-sidebar-primary-foreground"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => notReady(label)}
                  className="group flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                  <Icon className="size-4 transition-transform duration-300 group-hover:-rotate-6" aria-hidden="true" />
                  {label}
                  <span className="ml-auto font-mono text-[0.6rem] tracking-widest text-sidebar-foreground/35 uppercase">
                    Soon
                  </span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto space-y-4">
        <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent p-4">
          <p className="eyebrow text-sidebar-primary">Next up</p>
          <p className="mt-2 font-display text-lg leading-tight font-bold tracking-[-0.03em]">
            Finish JavaScript to unlock 38 more gigs
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sidebar-foreground/15">
            <div className="h-full w-3/5 rounded-full bg-sidebar-primary" />
          </div>
        </div>
        <div className="flex items-center gap-3 px-1">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-[1.5px] border-sidebar-foreground bg-lilac font-display text-sm font-extrabold text-ink">
            RS
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Riya Sharma</p>
            <p className="truncate text-xs text-sidebar-foreground/55">2nd year · B.Tech CSE</p>
          </div>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 px-1 text-xs text-sidebar-foreground/55 transition-colors hover:text-sidebar-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to firstearn.in
        </Link>
      </div>
    </aside>
  );
}

function MobileBar() {
  return (
    <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-ink/10 bg-background/90 px-5 backdrop-blur-md lg:hidden">
      <Link to="/" aria-label="FirstEarn home">
        <Wordmark className="text-2xl" />
      </Link>
      <span className="grid size-9 place-items-center rounded-full border-[1.5px] border-ink bg-lilac font-display text-xs font-extrabold">
        RS
      </span>
    </div>
  );
}

function MobileTabs() {
  return (
    <nav
      aria-label="Dashboard sections"
      className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border-[1.5px] border-ink bg-ink p-1.5 text-paper shadow-[var(--shadow-float)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {sections.map(({ label, icon: Icon, ready }) => (
          <li key={label}>
            <button
              type="button"
              aria-current={ready ? "page" : undefined}
              onClick={ready ? undefined : () => notReady(label)}
              className={cn(
                "flex h-13 w-full flex-col items-center justify-center gap-1 rounded-xl text-[0.62rem] font-medium",
                ready ? "bg-marigold text-ink" : "text-paper/65",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="max-w-full truncate px-1">{label.replace("Explore ", "").replace("My ", "")}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* --------------------------------- Header --------------------------------- */

function Greeting() {
  return (
    <header className="animate-rise grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <div className="min-w-0">
        <p className="eyebrow text-muted-foreground">Sunday, 20 December</p>
        <h1 className="display mt-4 text-[clamp(2.75rem,6vw,5rem)] font-extrabold">
          Good morning, <span className="font-medium italic">Riya.</span>
        </h1>
        <p className="mt-3 text-lg text-ink-soft">Your next opportunity is waiting.</p>
      </div>
      <button
        type="button"
        onClick={() =>
          toast("You're all caught up", { description: "Kettle & Co. paid ₹500 on 18 Dec." })
        }
        className="relative hidden size-12 place-items-center rounded-full border-[1.5px] border-ink bg-card transition-transform hover:-translate-y-0.5 sm:grid"
        aria-label="Notifications"
      >
        <Bell className="size-4.5" aria-hidden="true" />
        <span className="absolute top-2.5 right-3 size-2 rounded-full bg-persimmon" aria-hidden="true" />
      </button>
    </header>
  );
}

/* -------------------------------- Earnings -------------------------------- */

const confetti: Array<{ className: string; rotate: number; delay: string }> = [
  { className: "top-[14%] left-[46%] h-3 w-6 rounded-full bg-persimmon", rotate: 24, delay: "0s" },
  { className: "top-[30%] right-[30%] size-3 rounded-full bg-mint", rotate: 0, delay: "-1.2s" },
  { className: "top-[52%] left-[58%] h-2.5 w-7 rounded-full bg-lilac", rotate: -32, delay: "-2.4s" },
  { className: "top-[10%] right-[10%] size-4 rounded-sm bg-marigold", rotate: 18, delay: "-0.6s" },
  { className: "top-[62%] right-[8%] h-2.5 w-5 rounded-full bg-peacock", rotate: 52, delay: "-3.1s" },
  { className: "top-[44%] left-[40%] size-2.5 rounded-full bg-paper", rotate: 0, delay: "-1.8s" },
];

function EarningsCard() {
  return (
    <section
      aria-labelledby="earnings-title"
      className="animate-rise ink-dots relative isolate flex flex-col overflow-hidden rounded-[2rem] border-[1.5px] border-ink bg-ink text-paper xl:col-span-7"
      style={{ animationDelay: "80ms" }}
    >
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-24 -z-10 size-96 rounded-full opacity-60 blur-3xl"
        style={{ background: "color-mix(in oklab, var(--marigold) 45%, transparent)" }}
      />
      {confetti.map((piece) => (
        <span
          key={piece.className}
          aria-hidden="true"
          className={cn("animate-confetti absolute", piece.className)}
          style={{ "--r": `${piece.rotate}deg`, animationDelay: piece.delay } as CSSProperties}
        />
      ))}

      <div className="relative flex-1 p-7 sm:p-9">
        <div className="flex items-center justify-between gap-4">
          <h2 id="earnings-title" className="eyebrow text-paper/60">
            Total earnings
          </h2>
          <span className="rounded-full border border-paper/25 px-3 py-1 font-mono text-[0.68rem] text-paper/75">
            UPI · riya@okaxis
          </span>
        </div>

        <p className="display mt-8 text-[clamp(6rem,17vw,12.5rem)] font-extrabold text-marigold">₹500</p>

        <div className="absolute right-5 bottom-5 rotate-12 text-marigold sm:right-9 sm:bottom-7">
          <div className="animate-pop" style={{ animationDelay: "500ms" }}>
            <Stamp ring="FIRST EARNING · UNLOCKED · FIRST EARNING ·" size={124}>
              <Sparkles className="size-9" strokeWidth={1.5} aria-hidden="true" />
            </Stamp>
          </div>
        </div>

        <p className="mt-4 max-w-[16rem] text-paper/75 text-pretty sm:max-w-xs">
          That's your first one. You earned it with skills you proved, not a resume.
        </p>
      </div>

      <div
        className="perforation grid gap-5 border-paper/30 px-7 py-6 sm:grid-cols-2 sm:px-9"
        style={{ "--notch-bg": "var(--background)" } as CSSProperties}
      >
        <div className="min-w-0">
          <p className="eyebrow text-paper/50">Paid · 18 Dec</p>
          <p className="mt-1.5 truncate font-semibold">Fix a mobile landing page</p>
          <p className="truncate text-sm text-paper/60">Kettle &amp; Co.</p>
        </div>
        <div>
          <p className="eyebrow text-paper/50">Next milestone · ₹2,000</p>
          <div
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-paper/15"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={2000}
            aria-valuenow={500}
            aria-label="Progress to the ₹2,000 milestone"
          >
            <div className="h-full w-1/4 rounded-full bg-marigold" />
          </div>
          <p className="mt-2 text-sm text-paper/60">Three more gigs like this one gets you there.</p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Skill identity ----------------------------- */

type Skill = {
  name: string;
  glyph: string;
  status: "Passed" | "In progress";
  detail: string;
  progress: number;
  tone: string;
};

const skills: Skill[] = [
  { name: "HTML", glyph: "</>", status: "Passed", detail: "Scored 92% · verified 12 Dec", progress: 100, tone: "bg-persimmon text-paper" },
  { name: "CSS", glyph: "#{}", status: "Passed", detail: "Scored 88% · verified 14 Dec", progress: 100, tone: "bg-peacock text-paper" },
  { name: "JavaScript", glyph: "JS", status: "In progress", detail: "3 of 5 challenges done", progress: 60, tone: "bg-marigold text-ink" },
];

function SkillBadge({ skill }: { skill: Skill }) {
  const passed = skill.status === "Passed";
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative grid size-[4.5rem] shrink-0 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeDasharray={passed ? undefined : "2 6"}
          className="text-ink/20"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - skill.progress / 100)}
          className="text-ink"
        />
      </svg>
      <span
        className={cn(
          "grid size-[3.4rem] rotate-[-8deg] place-items-center rounded-2xl border-[1.5px] border-ink font-mono text-sm font-semibold tracking-tight transition-transform duration-300 group-hover:rotate-0",
          skill.tone,
        )}
      >
        {skill.glyph}
      </span>
      {passed ? (
        <span className="absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full border-[1.5px] border-ink bg-mint">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      ) : null}
    </div>
  );
}

function SkillIdentity() {
  return (
    <section
      aria-labelledby="skills-title"
      className="animate-rise flex flex-col rounded-[2rem] border-[1.5px] border-ink bg-card p-7 sm:p-9 xl:col-span-5"
      style={{ animationDelay: "160ms" }}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted-foreground">Skill identity</p>
          <h2 id="skills-title" className="mt-2 font-display text-3xl font-bold tracking-[-0.04em]">
            What you've proven
          </h2>
        </div>
        <p className="font-mono text-xs text-muted-foreground">2 of 3</p>
      </div>

      <ul className="mt-7 flex-1 divide-y divide-dashed divide-ink/25">
        {skills.map((skill) => (
          <li key={skill.name} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-5 first:pt-0 last:pb-0">
            <SkillBadge skill={skill} />
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-bold tracking-[-0.03em]">{skill.name}</p>
              <p className="text-sm text-pretty text-muted-foreground">{skill.detail}</p>
            </div>
            {skill.status === "Passed" ? (
              <span className="rounded-full border-[1.5px] border-ink bg-mint px-3 py-1 text-xs font-semibold">
                Passed
              </span>
            ) : (
              <span className="rounded-full border-[1.5px] border-dashed border-ink px-3 py-1 text-xs font-semibold whitespace-nowrap">
                In progress
              </span>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => notReady("My Skills")}
        className="btn btn-sm btn-paper mt-7 w-full"
      >
        Continue JavaScript · challenge 4
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </section>
  );
}

/* ------------------------------ Perfect match ----------------------------- */

function ApplyButton({
  gig,
  applied,
  onApply,
  className,
}: {
  gig: Gig;
  applied: boolean;
  onApply: (gig: Gig) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onApply(gig)}
      aria-label={applied ? `Applied to ${gig.title}` : `Apply to ${gig.title}`}
      aria-pressed={applied}
      className={cn("btn btn-sm", applied ? "bg-mint text-ink" : "btn-ink", className)}
    >
      {applied ? (
        <>
          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          Applied
        </>
      ) : (
        <>
          Apply
          <ArrowRight className="size-4" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

function PerfectMatch({ applied, onApply }: { applied: ReadonlySet<string>; onApply: (gig: Gig) => void }) {
  const gig = gigs.find((item) => item.match === 100);
  if (!gig) return null;
  return (
    <section
      aria-labelledby="match-title"
      className="animate-rise grain relative isolate mt-6 overflow-hidden rounded-[2rem] border-[1.5px] border-ink bg-marigold shadow-[var(--shadow-hard)]"
      style={{ animationDelay: "240ms" }}
    >
      <div className="grid gap-8 p-7 sm:p-9 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-12">
        <div className="relative z-10">
          <p className="eyebrow flex items-center gap-2">
            <span className="ping-dot size-2 rounded-full bg-persimmon text-persimmon" aria-hidden="true" />
            Made for you
          </p>
          <p className="display mt-3 text-[clamp(5rem,11vw,8.5rem)] font-extrabold">
            100<span className="text-[0.55em]">%</span>
          </p>
          <p className="-mt-1 font-display text-2xl font-bold tracking-[-0.04em]">Match</p>
        </div>

        <div className="relative z-10 min-w-0 md:border-l-[1.5px] md:border-dashed md:border-ink/40 md:pl-12">
          <div className="flex items-center gap-3">
            <CompanyMark gig={gig} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{gig.company}</p>
              <p className="truncate text-xs text-ink/65">{gig.companyKind}</p>
            </div>
          </div>
          <h2 id="match-title" className="mt-5 font-display text-4xl leading-[0.98] font-bold tracking-[-0.04em] text-balance sm:text-5xl">
            {gig.title}
          </h2>
          <p className="mt-3 max-w-lg text-ink/75 text-pretty">{gig.blurb}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {gig.skills.map((skill) => (
              <SkillTag key={skill} className="border-ink bg-paper">
                <Check className="mr-1 size-3" strokeWidth={3} aria-hidden="true" />
                {skill}
              </SkillTag>
            ))}
            <SkillTag className="border-ink bg-ink text-paper">First-earner friendly</SkillTag>
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t-[1.5px] border-dashed border-ink/40 pt-6">
            <div>
              <p className="eyebrow">You earn</p>
              <p className="display mt-1 text-6xl font-extrabold sm:text-7xl">{formatRupees(gig.pay)}</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <p className="font-mono text-xs text-ink/70">
                {gig.duration} · {gig.due}
              </p>
              <ApplyButton gig={gig} applied={applied.has(gig.id)} onApply={onApply} className="h-12 px-6 text-base" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Discovery ------------------------------- */

function Discovery({ applied, onApply }: { applied: ReadonlySet<string>; onApply: (gig: Gig) => void }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const category = categories.find((item) => item === search.cat) ?? "All";
  const firstOnly = search.first === true;

  const update = (next: { q: string; cat: string; first: boolean }) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: {
        ...(next.q.trim() ? { q: next.q.trim() } : {}),
        ...(next.cat !== "All" ? { cat: next.cat } : {}),
        ...(next.first ? { first: true } : {}),
      },
    });
  };

  const needle = query.trim().toLowerCase();
  const results = gigs
    .filter((gig) => gig.match < 100)
    .filter((gig) => category === "All" || gig.category === category)
    .filter((gig) => !firstOnly || gig.firstEarner)
    .filter(
      (gig) =>
        !needle ||
        [gig.title, gig.company, gig.category, ...gig.skills].some((text) => text.toLowerCase().includes(needle)),
    )
    .sort((a, b) => b.match - a.match);

  const clear = () => {
    setQuery("");
    update({ q: "", cat: "All", first: false });
  };

  return (
    <section aria-labelledby="discover-title" className="mt-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end">
        <div>
          <p className="eyebrow text-muted-foreground">Recommended for you</p>
          <h2 id="discover-title" className="display mt-4 text-[clamp(2.25rem,4.6vw,3.75rem)] font-extrabold">
            Find your next gig
          </h2>
        </div>
        <label className="relative block">
          <span className="sr-only">Search gigs</span>
          <Search className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              update({ q: event.target.value, cat: category, first: firstOnly });
            }}
            placeholder="Search by skill, company or task"
            className="h-13 w-full rounded-full border-[1.5px] border-ink bg-card pr-5 pl-12 text-[0.9375rem] shadow-[var(--shadow-hard-sm)] transition-shadow outline-hidden placeholder:text-muted-foreground focus-visible:shadow-[var(--shadow-hard)]"
          />
        </label>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          {categories.map((item) => {
            const active = item === category;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => update({ q: query, cat: item, first: firstOnly })}
                className={cn(
                  "h-10 rounded-full border-[1.5px] border-ink px-4 text-sm font-medium transition-all duration-200",
                  active ? "bg-ink text-paper" : "bg-transparent hover:-translate-y-0.5 hover:bg-card",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={firstOnly}
          onClick={() => update({ q: query, cat: category, first: !firstOnly })}
          className={cn(
            "ml-auto flex h-10 items-center gap-2 rounded-full border-[1.5px] border-ink px-4 text-sm font-medium transition-all duration-200",
            firstOnly ? "bg-marigold" : "border-dashed hover:bg-card",
          )}
        >
          <Sparkles className="size-4" aria-hidden="true" />
          First-earner friendly
        </button>
      </div>

      <p className="mt-6 font-mono text-xs text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "gig" : "gigs"} · sorted by match
      </p>

      {results.length > 0 ? (
        <ul className="mt-5 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {results.map((gig) => (
            <li key={gig.id}>
              <GigTicket
                gig={gig}
                action={<ApplyButton gig={gig} applied={applied.has(gig.id)} onApply={onApply} />}
              />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => notReady("My Skills")}
              className="group flex h-full min-h-64 w-full flex-col justify-between rounded-[1.25rem] border-[1.5px] border-dashed border-ink/50 p-6 text-left transition-colors duration-300 hover:border-solid hover:border-ink hover:bg-card"
            >
              <span className="eyebrow text-muted-foreground">Locked for now</span>
              <span>
                <span className="display block text-7xl font-extrabold">+38</span>
                <span className="mt-3 block max-w-[16rem] font-display text-xl leading-tight font-bold tracking-[-0.03em]">
                  gigs open up when you pass JavaScript.
                </span>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                  Continue challenge 4
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </button>
          </li>
        </ul>
      ) : (
        <div className="mt-5 grid place-items-center rounded-[2rem] border-[1.5px] border-dashed border-ink/40 px-6 py-16 text-center">
          <MatchRing value={0} size={64} className="text-ink/40" />
          <p className="mt-5 font-display text-2xl font-bold tracking-[-0.04em]">No gigs fit that search</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Try a different skill or category. New gigs are added every morning.
          </p>
          <button type="button" onClick={clear} className="btn btn-sm btn-paper mt-6">
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
