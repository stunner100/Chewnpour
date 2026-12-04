import { SOFT, SECTION_HEADING, ArrowIcon, CheckIcon, SlideCitation, Bar } from './landingUi';

/**
 * Before/after upload story, the three steps, and the six-tile feature shelf.
 */

const STEPS = [
  {
    title: 'Drop in your lecture files',
    body: 'Slides, PDFs, DOCX or a photo of a handout. ChewnPour reads them and finds the topics.',
  },
  {
    title: 'Study a lesson that makes sense',
    body: 'Each topic becomes definitions, mechanisms and worked examples, written the way a good tutor explains.',
  },
  {
    title: 'Practise until it sticks',
    body: 'Quizzes and timed exams pull from your own material, then show the topics you keep missing.',
  },
];

const MASTERY = [
  { topic: 'Sensory memory', pct: 86, color: '#1a9e55' },
  { topic: 'Working memory', pct: 64, color: '#007AFF' },
  { topic: 'Long-term memory', pct: 40, color: '#F5A524' },
  { topic: 'Retrieval', pct: 12, color: '#E5484D' },
];

const PILE = [
  { left: '4%', top: 6, rot: -8, label: 'Lecture 1 · slide 3 of 31' },
  { left: '30%', top: 0, rot: 5, label: 'Lecture 4 · slide 19 of 28' },
  { left: '54%', top: 14, rot: -3, label: 'Lecture 6 · slide 7 of 24' },
  { left: '12%', top: 96, rot: 4, label: 'Lecture 2 · slide 22 of 26' },
  { left: '40%', top: 104, rot: -6, label: 'Lecture 7 · slide 12 of 30' },
  { left: '62%', top: 92, rot: 7, label: 'Lecture 8 · slide 2 of 22' },
];

export const BeforeAfterSection = () => (
  <section className="mx-auto max-w-[1160px] px-5 pt-24 md:pt-40">
    <h2 className={`${SECTION_HEADING} max-w-[820px]`}>Revision used to mean re-reading 200 slides the night before.</h2>
    <p className={`${SECTION_HEADING} mt-4 max-w-[820px] text-[#8e8e93]`}>Now it starts with one upload.</p>

    <div className="mt-16 flex flex-wrap items-center gap-8 overflow-hidden rounded-3xl border border-[#ececee] p-5 md:p-10">
      <div className="min-w-0 flex-[1_1_360px]">
        <div className="text-[13px] font-semibold text-[#6b6b70]">Before</div>
        <div aria-hidden="true" className="relative mt-5 h-[232px] [zoom:0.72] md:[zoom:1]">
          {PILE.map((slide) => (
            <div
              key={slide.label}
              className="absolute h-[116px] w-[190px] rounded-[10px] border border-[#e4e4e7] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.04)]"
              style={{ left: slide.left, top: slide.top, transform: `rotate(${slide.rot}deg)` }}
            >
              <div className="text-[11px] font-semibold text-[#6b6b70]">{slide.label}</div>
              <div className="mt-2.5 flex flex-col gap-1.5">
                <Bar width="80%" />
                <Bar width="64%" />
                <Bar width="72%" />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[15px] text-[#6b6b70]">8 lecture decks, 214 slides, and the exam is on Friday.</p>
      </div>

      <div
        aria-hidden="true"
        className="flex h-14 w-14 flex-none rotate-90 items-center justify-center rounded-full bg-[#141414] text-white md:rotate-0"
      >
        <ArrowIcon size={22} />
      </div>

      <div className="min-w-0 flex-[1_1_360px]">
        <div className="text-[13px] font-semibold text-[#6b6b70]">After one upload</div>
        <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_#ececee,0_8px_24px_rgba(0,0,0,0.04)]">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-bold">PSY 201 · 4 topics</span>
            <span className="text-[13px] text-[#6b6b70]">Mastery</span>
          </div>
          {MASTERY.map((row) => (
            <div key={row.topic} className="flex items-center gap-2.5 text-sm">
              <span className="min-w-0 flex-1 whitespace-nowrap">{row.topic}</span>
              <span className="h-1.5 w-14 flex-none rounded-full bg-[#f0f0f1] sm:w-[90px]">
                <span className="block h-1.5 rounded-full" style={{ width: `${row.pct}%`, background: row.color }} />
              </span>
              <span className="w-9 text-right tabular-nums text-[#6b6b70]">{row.pct}%</span>
            </div>
          ))}
          <div className="mt-1 flex flex-wrap gap-2 text-[13px] font-semibold">
            <span className="inline-flex h-8 items-center rounded-full bg-[#141414] px-3 text-white">
              40 practice questions
            </span>
            <span className="inline-flex h-8 items-center rounded-full bg-[#f0f0f1] px-3">Mock exam ready</span>
          </div>
        </div>
        <p className="mt-4 text-[15px] text-[#6b6b70]">
          Lessons, quizzes and a mock exam, sorted by what you know least, so you can track what stuck.
        </p>
      </div>
    </div>

    <ol className="m-0 mt-14 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-8 p-0">
      {STEPS.map((step, index) => (
        <li key={step.title}>
          <span className="inline-flex rounded-lg px-2 py-1 text-xs font-semibold shadow-[inset_0_0_0_1.5px_#141414]">
            Step {index + 1}
          </span>
          <h3 className="cp-display m-0 mt-3.5 text-[22px] font-bold">{step.title}</h3>
          <p className="mt-2 max-w-[340px] text-[15px] leading-[1.5] text-[#6b6b70]">{step.body}</p>
        </li>
      ))}
    </ol>
  </section>
);

const FeatureTile = ({ title, subtitle, children }) => (
  <div className={`flex h-[330px] flex-col overflow-hidden rounded-3xl ${SOFT}`}>
    <div className="px-6 pt-6 text-center">
      <h3 className="m-0 text-xl font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-[#6b6b70]">{subtitle}</p>
    </div>
    <div aria-hidden="true" className="flex flex-1 flex-col">
      {children}
    </div>
  </div>
);

export const FeaturesSection = () => (
  <section id="features" className="mx-auto max-w-[1160px] scroll-mt-20 px-5 pt-24 text-center md:pt-40">
    <h2 className={`${SECTION_HEADING} mx-auto max-w-[720px]`}>
      Everything you need between the lecture and the exam hall.
    </h2>
    <div className="mt-[72px] grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5 text-left">
      <FeatureTile title="Structured lessons" subtitle="Every topic, explained step by step">
        <div className="mx-auto mt-7 w-[230px] flex-1 rounded-t-2xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
          <div className="text-[15px] font-bold">Long-term memory</div>
          <div className="mt-2.5 rounded-lg bg-[#F2F7FF] p-2 font-semibold text-[#0058c4]">Key idea</div>
          <div className="mt-2 flex flex-col gap-1.5">
            <Bar width="95%" />
            <Bar width="80%" />
            <Bar width="88%" />
          </div>
          <div className="mt-2.5 rounded-lg bg-[#FFF6DB] p-2 font-semibold text-[#8a5a00]">Worked example</div>
        </div>
      </FeatureTile>

      <FeatureTile title="Exam-style quizzes" subtitle="Built from your slides, not the internet">
        <div className="mx-auto mt-6 flex w-[250px] -rotate-2 flex-col gap-1.5 rounded-2xl bg-white p-3.5 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
          <div className="text-[13px] font-semibold leading-[1.4]">Which component stores visual information?</div>
          <div className="rounded-lg px-2.5 py-[7px] shadow-[inset_0_0_0_1px_#ececee]">Phonological loop</div>
          <div className="flex items-center justify-between rounded-lg bg-[#007AFF] px-2.5 py-[7px] font-semibold text-white">
            Visuospatial sketchpad <CheckIcon size={14} />
          </div>
          <div className="rounded-lg px-2.5 py-[7px] shadow-[inset_0_0_0_1px_#ececee]">Episodic buffer</div>
        </div>
      </FeatureTile>

      <FeatureTile title="An AI tutor that read your notes" subtitle="Answers cite the slide they came from">
        <div className="mx-auto mt-7 flex w-[250px] flex-col gap-2 text-xs leading-[1.45]">
          <div className="max-w-[80%] self-end rounded-[14px_14px_4px_14px] bg-[#007AFF] px-[11px] py-[9px] text-white">
            What did the lecturer stress in week 3?
          </div>
          <div className="max-w-[90%] rounded-[14px_14px_14px_4px] bg-white px-[11px] py-[9px] shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
            Three things: capacity limits, the dual-task evidence, and how WM differs from short-term memory.
          </div>
          <SlideCitation>Lecture 3 · slides 4 and 12</SlideCitation>
        </div>
      </FeatureTile>

      <FeatureTile title="University past questions" subtitle="Practise a real paper as a timed exam">
        <div className="relative mx-auto mt-7 h-[190px] w-[240px]">
          <div className="absolute left-5 top-0 h-[170px] w-[200px] -rotate-[7deg] rounded-xl bg-white p-3 text-[11px] text-[#6b6b70] shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
            2021 · Final
          </div>
          <div className="absolute left-5 top-2 h-[170px] w-[200px] rotate-[4deg] rounded-xl bg-white p-3 text-[11px] text-[#6b6b70] shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
            2022 · Final
          </div>
          <div className="absolute left-5 top-[18px] h-[170px] w-[200px] rounded-xl bg-white p-3.5 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <div className="font-bold">PSY 201 · 2023 Mid-sem</div>
            <div className="mt-1 text-[#6b6b70]">30 questions</div>
            <div className="mt-2.5 flex flex-col gap-[5px]">
              <Bar width="90%" height="h-[5px]" />
              <Bar width="72%" height="h-[5px]" />
            </div>
            <div className="mt-4 inline-flex h-7 items-center rounded-full bg-[#141414] px-2.5 font-semibold text-white">
              Practise as exam
            </div>
          </div>
        </div>
      </FeatureTile>

      <FeatureTile title="Timed exam mode" subtitle="About a minute per question, like the real thing">
        <div className="mx-auto mt-7 w-[250px] rounded-2xl bg-[#141414] p-[18px] text-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          <div className="flex justify-between text-xs text-[#a1a1aa]">
            <span>Question 12 of 30</span>
            <span>Time left</span>
          </div>
          <div className="mt-1.5 text-right text-[40px] font-bold tabular-nums tracking-[-0.02em]">18:42</div>
          <div className="mt-3 h-1.5 rounded-full bg-[#2e2e33]">
            <div className="h-1.5 w-[40%] rounded-full bg-[linear-gradient(90deg,#A92580,#F7BC00)]" />
          </div>
        </div>
        <div className="mx-auto mt-3.5 flex gap-1.5 text-xs font-semibold">
          <span className="rounded-full bg-white px-2.5 py-[5px]">Flag for review</span>
          <span className="rounded-full bg-white px-2.5 py-[5px]">Next question →</span>
        </div>
      </FeatureTile>

      <FeatureTile title="Listen on the way to class" subtitle="Turn a topic into an audio lesson">
        <div className="mx-auto mt-8 flex w-[260px] items-center gap-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#141414]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
              <path d="M7 5v14l12-7z" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold">Working memory · 6 min</div>
            <div className="mt-2 flex h-[22px] items-center gap-0.5">
              {[8, 16, 22, 12, 18, 9, 20, 14, 8, 17, 11, 19, 7, 15].map((h, i) => (
                <span
                  key={i}
                  className={`w-[3px] rounded-sm ${i < 6 ? 'bg-[#141414]' : 'bg-[#d4d4d8]'}`}
                  style={{ height: h }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto mt-2.5 flex w-[260px] flex-col gap-1.5">
          {[
            ['Sensory memory', '5 min'],
            ['Long-term memory', '7 min'],
          ].map(([topic, length]) => (
            <div key={topic} className="flex justify-between rounded-xl bg-white/60 px-3.5 py-2.5 text-[13px]">
              <span>{topic}</span>
              <span className="text-[#6b6b70]">{length}</span>
            </div>
          ))}
        </div>
      </FeatureTile>
    </div>
  </section>
);
