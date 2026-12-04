import { Link } from 'react-router-dom';
import BrandLogo from '../BrandLogo';
import { SOFT, PILL_DARK, PILL_LIGHT, SECTION_HEADING, CheckIcon, Avatar } from './landingUi';

/**
 * Testimonials, FAQ, closing call with floating artifacts, and the footer.
 */

const TESTIMONIALS = [
  {
    initials: 'KB',
    name: 'Kwame B.',
    role: 'Engineering student',
    quote:
      'The lesson breakdowns are spot on and the quizzes save me so much time. I focus on understanding instead of drowning in slides.',
  },
  {
    initials: 'EO',
    name: 'Efua O.',
    role: 'Law student',
    quote: 'Incredibly intuitive. Upload, study, quiz, ask. I can’t imagine revising without it now.',
  },
];

const FAQS = [
  {
    q: 'Is ChewnPour really free?',
    a: 'Yes. Uploads, lessons, quizzes, the AI tutor and progress tracking are all free. No subscription and no credit packs.',
  },
  {
    q: 'What files can I upload?',
    a: 'PDF, PPTX and DOCX lecture files and images, up to 50 MB each. Scanned PDFs are read with OCR.',
  },
  {
    q: 'Does the tutor just search the internet?',
    a: 'No. It answers from the lesson and files you uploaded, so its explanations match what your lecturer taught.',
  },
  {
    q: 'Can I change a lesson I don’t like?',
    a: 'Yes. Ask for a simpler explanation, go deeper on a section, or generate a quiz on one subtopic.',
  },
  {
    q: 'What happens to my uploads?',
    a: 'They’re stored securely and only used to build your own lessons. We never sell your data or use it to train public models.',
  },
];

export const TestimonialsSection = () => (
  <section className="mx-auto max-w-[1160px] px-5 pt-24 md:pt-40">
    <figure className="m-0">
      <div
        aria-hidden="true"
        className="cp-display bg-[linear-gradient(135deg,#A92580,#F7BC00)] bg-clip-text text-[120px] font-bold leading-[0.7] text-transparent"
      >
        “
      </div>
      <blockquote className="cp-display m-0 mt-4 max-w-[900px] text-[clamp(28px,3.4vw,44px)] font-bold leading-[1.15] tracking-[-0.01em]">
        ChewnPour completely transformed how I approach exams. It feels like a personal tutor on call: lessons, quizzes
        and follow&#8209;ups in one place.
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 text-[15px] text-[#6b6b70]">
        <Avatar initials="AM" size={36} />
        <span>
          <span className="font-semibold text-[#141414]">Akosua M.</span> · Medical student
        </span>
      </figcaption>
    </figure>
    <div className="mt-16 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
      {TESTIMONIALS.map((t) => (
        <figure key={t.name} className={`m-0 flex flex-col gap-6 rounded-3xl p-8 ${SOFT}`}>
          <blockquote className="m-0 text-xl font-semibold leading-[1.4]">“{t.quote}”</blockquote>
          <figcaption className="flex items-center gap-2.5 text-sm text-[#6b6b70]">
            <Avatar initials={t.initials} size={30} />
            <span>
              <span className="font-semibold text-[#141414]">{t.name}</span> · {t.role}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);

export const FaqSection = () => (
  <section id="faq" className="mx-auto flex max-w-[1160px] scroll-mt-20 flex-wrap gap-x-20 gap-y-10 px-5 pt-24 md:pt-40">
    <h2 className={`${SECTION_HEADING} flex-[1_1_300px]`}>Questions students ask first</h2>
    <div className="flex flex-[999_1_520px] flex-col gap-3">
      {FAQS.map((item, index) => (
        <details
          key={item.q}
          open={index === 0}
          className={`rounded-2xl transition-colors hover:bg-[#eeeef0] ${SOFT}`}
        >
          <summary className="flex min-h-16 items-center justify-between gap-4 rounded-2xl px-6 py-5 text-base font-semibold">
            {item.q}
            <svg
              className="cp-chev flex-none transition-transform"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <p className="m-0 -mt-2 px-6 pb-5 text-[15px] leading-[1.55] text-[#52525b]">{item.a}</p>
        </details>
      ))}
    </div>
  </section>
);

const FloatTile = ({ className, style, children }) => (
  <span
    className={`absolute flex h-20 w-20 items-center justify-center rounded-[22px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${className}`}
    style={style}
  >
    {children}
  </span>
);

const ClosingArtifacts = () => (
  <div aria-hidden="true" className="cp-fade cp-drift pointer-events-none absolute inset-0 hidden xl:block">
    <FloatTile className="bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08),0_0_0_1px_#ececee]" style={{ left: '9%', top: '26%', rotate: '-8deg' }}>
      <span className="absolute left-[22%] top-[16%] h-[62%] w-[56%] rounded bg-[#f4f4f5]" />
      <span className="absolute bottom-[14%] left-[12%] rounded bg-[#E5484D] px-1.5 py-0.5 text-[13px] font-bold text-white">PDF</span>
    </FloatTile>
    <FloatTile className="bg-[#007AFF]" style={{ left: '17%', top: '58%', rotate: '6deg' }}>
      <span className="flex w-12 flex-col gap-1.5">
        <span className="h-1.5 w-[70%] rounded-full bg-white" />
        <span className="h-1 rounded-full bg-white/60" />
        <span className="h-1 w-[85%] rounded-full bg-white/60" />
      </span>
    </FloatTile>
    <FloatTile className="bg-[#1a9e55] text-white" style={{ left: '3%', top: '72%', rotate: '-4deg' }}>
      <CheckIcon size={34} strokeWidth={3} />
    </FloatTile>
    <FloatTile className="bg-[linear-gradient(135deg,#A92580,#F7BC00)]" style={{ right: '9%', top: '24%', rotate: '7deg' }}>
      <span className="text-2xl font-bold tracking-[-0.02em] text-white">92%</span>
    </FloatTile>
    <FloatTile className="bg-[#141414]" style={{ right: '17%', top: '56%', rotate: '-6deg' }}>
      <span className="text-xl font-bold tabular-nums text-white">18:42</span>
    </FloatTile>
    <FloatTile className="bg-[#3f3f46]" style={{ right: '4%', top: '70%', rotate: '5deg' }}>
      <span className="flex items-center gap-[3px]">
        {[14, 28, 20, 32, 12].map((h, i) => (
          <span key={i} className="w-1 rounded-sm bg-white" style={{ height: h }} />
        ))}
      </span>
    </FloatTile>
  </div>
);

export const ClosingSection = ({ onCta }) => (
  <section className="relative overflow-hidden px-5 py-[120px] text-center md:py-[200px]">
    <ClosingArtifacts />
    <h2 className="cp-display relative m-0 mx-auto max-w-[900px] text-[clamp(40px,4.6vw,60px)] font-bold leading-[1.02] tracking-[-0.015em]">
      <span className="block">Find the gaps.</span>
      <span className="block">Fix them before the exam.</span>
    </h2>
    <p className="relative mx-auto mt-5 max-w-[600px] text-lg leading-[1.5] text-[#6b6b70] [text-wrap:balance]">
      Free for every student. Your first lesson is about two minutes away.
    </p>
    <div className="relative mt-10 flex flex-wrap justify-center gap-2">
      <Link to="/signup" onClick={() => onCta('bottom_start_free')} className={PILL_DARK}>
        Start studying free
      </Link>
      <Link to="/login" onClick={() => onCta('bottom_login')} className={PILL_LIGHT}>
        Log in
      </Link>
    </div>
  </section>
);

export const LandingFooter = () => (
  <footer className="-mt-8 overflow-hidden px-5 pt-[120px] text-white md:pt-40">
    <div className="mx-auto flex max-w-[1160px] flex-wrap justify-between gap-12">
      <div className="flex-[1_1_260px]">
        <BrandLogo variant="white" className="h-7 w-auto" />
        <p className="mt-4 max-w-[280px] text-[15px] leading-[1.5] text-[#adadad]">
          The study workspace that turns your lecture files into lessons, quizzes and exam practice.
        </p>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-16 gap-y-6 text-[15px]">
        <div className="flex flex-col lg:[@media(pointer:fine)]:gap-2.5">
          <span className="text-[13px] text-[#adadad]">Product</span>
          <a href="#features" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">Features</a>
          <a href="#modes" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">Study modes</a>
          <Link to="/past-questions" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">Past questions</Link>
        </div>
        <div className="flex flex-col lg:[@media(pointer:fine)]:gap-2.5">
          <span className="text-[13px] text-[#adadad]">Help</span>
          <a href="#faq" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">FAQ</a>
          <Link to="/login" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">Log in</Link>
        </div>
        <div className="flex flex-col lg:[@media(pointer:fine)]:gap-2.5">
          <span className="text-[13px] text-[#adadad]">Legal</span>
          <Link to="/privacy" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">Privacy</Link>
          <Link to="/terms" className="flex min-h-11 items-center hover:opacity-80 lg:[@media(pointer:fine)]:min-h-0">Terms</Link>
        </div>
      </nav>
    </div>
    <div className="mx-auto mt-20 max-w-[1160px] text-[13px] text-[#adadad]">© {new Date().getFullYear()} ChewnPour</div>
    <div aria-hidden="true" className="mt-12 h-[15vw] max-h-[220px] overflow-hidden">
      <svg viewBox="0 0 1000 200" className="block h-auto w-full">
        <text
          x="6"
          y="188"
          textLength="988"
          lengthAdjust="spacingAndGlyphs"
          fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="236"
          fill="rgba(255,255,255,0.07)"
        >
          chewnpour
        </text>
      </svg>
    </div>
  </footer>
);
