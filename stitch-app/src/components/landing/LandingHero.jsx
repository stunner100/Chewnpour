import { Link } from 'react-router-dom';
import BrandLogo from '../BrandLogo';
import { PILL_DARK, PILL_LIGHT, ArrowIcon, SlideCitation, Bar } from './landingUi';

/**
 * Landing header, hero sentence with inline artifacts, and the product window that traces a tutor answer back to its source slide.
 */

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#modes', label: 'How you study' },
  { href: '#faq', label: 'FAQ' },
];

const HeroPdfTile = () => (
  <span
    aria-hidden="true"
    className="cp-pop relative mx-[0.06em] -mt-[0.1em] inline-flex h-[0.86em] w-[0.86em] rotate-[-6deg] rounded-[0.24em] bg-white align-middle shadow-[0_0_0_1px_#ececee,0_8px_24px_rgba(0,0,0,0.06)]"
  >
    <span className="absolute left-[22%] top-[18%] h-[64%] w-[56%] rounded-[0.05em] bg-[#f4f4f5]" />
    <span className="absolute bottom-[14%] left-[14%] rounded-[0.05em] bg-[#E5484D] px-[0.08em] py-[0.03em] text-[0.2em] font-bold leading-[1.2] tracking-[0.02em] text-white">
      PDF
    </span>
  </span>
);

const HeroLessonTile = () => (
  <span
    aria-hidden="true"
    className="cp-pop cp-pop-2 mx-[0.06em] -mt-[0.1em] inline-flex h-[0.86em] w-[0.86em] rotate-[4deg] flex-col justify-center gap-[0.07em] rounded-[0.24em] bg-[#007AFF] px-[0.16em] align-middle shadow-[0_8px_24px_rgba(0,122,255,0.25)]"
  >
    <span className="block h-[0.07em] w-[70%] rounded-full bg-white" />
    <span className="block h-[0.045em] w-full rounded-full bg-white/60" />
    <span className="block h-[0.045em] w-[85%] rounded-full bg-white/60" />
    <span className="block h-[0.045em] w-[92%] rounded-full bg-white/60" />
  </span>
);

const HeroScoreTile = () => (
  <span
    aria-hidden="true"
    className="cp-pop cp-pop-3 mx-[0.06em] -mt-[0.1em] inline-flex h-[0.86em] w-[0.86em] rotate-[-3deg] items-center justify-center rounded-[0.24em] bg-[linear-gradient(135deg,#A92580,#F7BC00)] align-middle text-white shadow-[0_8px_24px_rgba(169,37,128,0.25)]"
  >
    <span className="text-[0.3em] font-bold tracking-[-0.02em]">92%</span>
  </span>
);

export const LandingHeader = ({ onCta }) => (
  <header className="sticky top-0 z-20 border-b border-[#f0f0f1] bg-white/90 backdrop-blur-xl">
    <nav className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5">
      <div className="flex items-center gap-10">
        <Link to="/" aria-label="ChewnPour home" className="inline-flex h-11 items-center">
          <BrandLogo className="h-7 w-auto" decorative />
        </Link>
        <div className="hidden gap-7 text-[15px] font-semibold md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="inline-flex h-11 items-center hover:text-[#3a3a3a]">
              {link.label}
            </a>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          to="/login"
          onClick={() => onCta('nav_login')}
          className="inline-flex h-11 items-center rounded-full px-3 text-[15px] font-semibold transition-colors hover:bg-[#f0f0f1] sm:bg-[#f0f0f1] sm:px-[18px] sm:hover:bg-[#e6e6e8]"
        >
          Log in
        </Link>
        <Link
          to="/signup"
          onClick={() => onCta('nav_get_started')}
          className="inline-flex h-11 items-center rounded-full bg-[#141414] px-[18px] text-[15px] font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
        >
          Start free
        </Link>
      </div>
    </nav>
  </header>
);

const ProductWindow = () => (
  <div className="mx-auto mt-12 max-w-[1160px] rounded-[32px] bg-[#f4f4f5] px-4 pt-4 md:mt-[72px] md:px-10 md:pt-10">
    <div className="overflow-hidden rounded-t-[20px] bg-white text-left shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
      <div className="flex h-11 items-center gap-2 border-b border-[#f0f0f1] px-4" aria-hidden="true">
        <span className="h-[11px] w-[11px] rounded-full bg-[#e4e4e7]" />
        <span className="h-[11px] w-[11px] rounded-full bg-[#e4e4e7]" />
        <span className="h-[11px] w-[11px] rounded-full bg-[#e4e4e7]" />
        <span className="ml-4 inline-flex h-[26px] items-center overflow-hidden whitespace-nowrap rounded-lg bg-[#f4f4f5] px-3 text-xs text-[#6b6b70]">
          chewnpour.com/course/psy-201
        </span>
      </div>
      <div className="flex min-h-[440px] flex-wrap">
        {/* Source slides — the citation story starts here */}
        <aside className="hidden max-w-[260px] flex-[1_1_220px] border-r border-[#f0f0f1] bg-[#fafafa] px-4 py-5 text-[13px] md:block">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-semibold">Lecture 3 slides.pdf</span>
            <span className="text-[11px] text-[#6b6b70]">42 slides</span>
          </div>
          <div className="mt-3.5 flex flex-col gap-2.5" aria-hidden="true">
            {[11, 12, 13].map((page) => {
              const cited = page === 12;
              return (
                <div
                  key={page}
                  className={`relative h-[104px] rounded-lg bg-white p-2.5 ${
                    cited ? 'shadow-[0_0_0_2px_#E8A400]' : 'shadow-[0_0_0_1px_#e4e4e7]'
                  }`}
                >
                  <Bar width="60%" className="bg-[#d4d4d8]" />
                  {cited ? (
                    <>
                      <div className="mx-auto mt-2.5 h-[18px] w-16 rounded bg-[#FFE58A] shadow-[inset_0_0_0_1px_#E8A400]" />
                      <div className="mt-2 flex justify-center gap-1.5">
                        <span className="h-4 w-[34px] rounded bg-[#f0f0f1]" />
                        <span className="h-4 w-[34px] rounded bg-[#f0f0f1]" />
                        <span className="h-4 w-[34px] rounded bg-[#f0f0f1]" />
                      </div>
                    </>
                  ) : (
                    <div className="mt-2.5 flex flex-col gap-1.5">
                      <Bar width="90%" height="h-[5px]" />
                      <Bar width="75%" height="h-[5px]" />
                      <Bar width="82%" height="h-[5px]" />
                    </div>
                  )}
                  <span
                    className={`absolute bottom-1.5 right-2 text-[10px] font-semibold ${
                      cited ? 'text-[#7a5200]' : 'text-[#8e8e93]'
                    }`}
                  >
                    p.{page}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs leading-[1.45] text-[#6b6b70]">Every answer links back to the slide it came from.</p>
        </aside>

        <article className="flex-[999_1_300px] px-6 py-7">
          <div className="text-xs font-semibold text-[#0058c4]">Topic 2 · Lesson</div>
          <h2 className="m-0 mt-1.5 text-[28px] font-bold leading-[1.15] tracking-[-0.01em]">Working memory</h2>
          <p className="mt-3 max-w-[560px] text-[15px] leading-[1.6] text-[#3f3f46]">
            The small, active workspace your mind uses to hold and juggle information for a few seconds, like keeping a
            phone number in your head while you dial it.
          </p>
          <div className="mt-[18px] max-w-[560px] rounded-xl bg-[#F2F7FF] px-4 py-3.5">
            <div className="text-xs font-semibold text-[#0058c4]">Definition</div>
            <div className="mt-1 text-sm leading-[1.55]">
              Baddeley &amp; Hitch model: a{' '}
              <mark className="rounded-[3px] bg-[#FFE58A] px-0.5 text-inherit">central executive</mark> directing the
              phonological loop, the visuospatial sketchpad and the episodic buffer.
            </div>
          </div>
          <div className="mt-[18px] text-sm font-semibold">Likely exam angles</div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[13px]">
            {['Capacity limits (7 ± 2)', 'Dual-task studies', 'WM vs short-term memory'].map((angle) => (
              <span key={angle} className="rounded-full bg-[#f4f4f5] px-2.5 py-1.5">
                {angle}
              </span>
            ))}
          </div>
          <div className="mt-[22px] flex gap-2 text-[13px] font-semibold" aria-hidden="true">
            <span className="inline-flex h-9 items-center whitespace-nowrap rounded-full bg-[#141414] px-3.5 text-white">
              Start quiz · 10 questions
            </span>
            <span className="inline-flex h-9 items-center whitespace-nowrap rounded-full bg-[#f0f0f1] px-3.5">Ask tutor</span>
          </div>
          {/* Below 1024px the tutor panel is hidden, so the citation shows here instead */}
          <div className="mt-4 flex flex-col gap-2 rounded-xl bg-[#fafafa] p-3 text-[13px] leading-[1.5] shadow-[inset_0_0_0_1px_#f0f0f1] lg:hidden">
            <span className="text-[11px] font-semibold text-[#6b6b70]">AI tutor</span>
            <span>Think of it as a desk, not a filing cabinet. Only a few things fit at once.</span>
            <SlideCitation>Lecture 3 · slide 12</SlideCitation>
          </div>
        </article>

        <aside className="hidden max-w-[320px] flex-[1_1_260px] flex-col gap-2.5 border-l border-[#f0f0f1] bg-[#fafafa] p-5 text-[13px] leading-[1.5] lg:flex">
          <div className="text-xs font-semibold text-[#6b6b70]">AI tutor · this lesson</div>
          <div className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-[#007AFF] px-3 py-2.5 text-white">
            Explain this like I’m revising tonight
          </div>
          <div className="max-w-[92%] rounded-[14px_14px_14px_4px] bg-white px-3 py-2.5 shadow-[0_0_0_1px_#ececee]">
            Think of it as a desk, not a filing cabinet. You can only keep a few things on it at once, and the central
            executive decides what stays.
          </div>
          <SlideCitation>Lecture 3 · slide 12</SlideCitation>
          <div className="mt-1.5 flex flex-col items-start gap-1.5" aria-hidden="true">
            <span className="text-[11px] text-[#6b6b70]">Try next</span>
            <span className="rounded-full bg-white px-2.5 py-1.5 text-xs font-semibold shadow-[0_0_0_1px_#ececee]">
              Give me an exam-style example
            </span>
            <span className="rounded-full bg-white px-2.5 py-1.5 text-xs font-semibold shadow-[0_0_0_1px_#ececee]">
              Quiz me on the central executive
            </span>
          </div>
          <div
            className="mt-auto flex h-[38px] items-center rounded-[10px] bg-white px-3 text-[#8e8e93] shadow-[0_0_0_1px_#ececee]"
            aria-hidden="true"
          >
            Ask across your materials…
          </div>
        </aside>
      </div>
    </div>
  </div>
);

export const HeroSection = ({ onCta }) => (
  <section id="top" className="px-5 pt-[72px] text-center md:pt-[120px]">
    <h1 className="cp-display m-0 mx-auto max-w-[980px] text-[clamp(30px,9.2vw,84px)] font-bold leading-[1.04] tracking-[-0.022em]">
      <span className="block whitespace-nowrap">
        Upload <HeroPdfTile /> the slides.
      </span>
      <span className="block whitespace-nowrap">
        Study <HeroLessonTile /> the lesson.
      </span>
      <span className="block whitespace-nowrap">
        Ace <HeroScoreTile /> the exam.
      </span>
    </h1>
    <p className="mx-auto mt-7 max-w-[620px] text-lg leading-[1.45] text-[#6b6b70] md:text-xl md:leading-[1.4]">
      ChewnPour turns your lecture PDFs, slides and notes into structured lessons, exam-style quizzes and an AI tutor
      that answers from your own material. Free for every student.
    </p>
    <div className="mt-11 flex flex-wrap justify-center gap-2">
      <Link to="/signup" onClick={() => onCta('hero_start_free')} className={PILL_DARK}>
        Start studying free
      </Link>
      <Link to="/past-questions" onClick={() => onCta('hero_past_questions')} className={PILL_LIGHT}>
        Browse past questions
        <ArrowIcon />
      </Link>
    </div>
    <ProductWindow />
    <p className="mx-auto mt-7 text-sm text-[#6b6b70]">
      Works with PDF, PPTX, DOCX and scanned handouts · up to 50 MB per file
    </p>
  </section>
);
