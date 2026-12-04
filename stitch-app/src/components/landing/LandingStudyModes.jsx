import { SECTION_HEADING, CheckIcon, SlideCitation, Chip } from './landingUi';

/**
 * Tabbed study-mode demo (lesson, quiz, exam, tutor). Everything inside a panel is illustration; the tabs are the only control.
 */

const MODES = [
  {
    id: 'lesson',
    label: 'Lesson',
    kicker: 'Read',
    title: 'A lesson written from your slides',
    body: 'Definitions, mechanisms and worked examples, in the order your lecturer taught them. Ask for a simpler version any time.',
  },
  {
    id: 'quiz',
    label: 'Quiz',
    kicker: 'Recall',
    title: 'Questions that sound like your exam',
    body: 'Multiple-choice and short questions built from the topic you just read, with the right answer explained.',
  },
  {
    id: 'exam',
    label: 'Exam',
    kicker: 'Test yourself',
    title: 'A timed mock across the whole course',
    body: 'Questions from every topic on a countdown. Afterwards you see exactly which topics to go back to.',
  },
  {
    id: 'tutor',
    label: 'Tutor',
    kicker: 'Ask',
    title: 'A tutor who read the same notes',
    body: 'Ask about the lesson you have open. Answers point back to the slide they came from.',
  },
];

const LessonPanel = () => (
  <>
    <div className="text-xs font-semibold text-[#0058c4]">Topic 4 · Retrieval</div>
    <div className="mt-1.5 text-[22px] font-bold">Why you forget, and how to stop</div>
    <p className="mt-3 text-[15px] leading-[1.6] text-[#3f3f46]">
      Forgetting is usually a retrieval failure, not lost storage. The memory is there; the cue to reach it is missing.
    </p>
    <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2.5 text-sm">
      <div className="rounded-xl bg-[#F2F7FF] p-3">
        <div className="font-semibold text-[#0058c4]">Encoding specificity</div>
        <div className="mt-1 text-[#3f3f46]">Recall is best when the cues match how you learned it.</div>
      </div>
      <div className="rounded-xl bg-[#FFF6DB] p-3">
        <div className="font-semibold text-[#8a5a00]">Worked example</div>
        <div className="mt-1 text-[#3f3f46]">Divers who learned underwater recalled more underwater.</div>
      </div>
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#f0f0f1] pt-4">
      <span className="mr-1 text-[13px] text-[#6b6b70]">Not clicking?</span>
      <Chip>Explain it simpler</Chip>
      <Chip>Go deeper</Chip>
      <Chip>Quiz me on this</Chip>
    </div>
  </>
);

const QuizPanel = () => (
  <>
    <div className="flex justify-between text-[13px] text-[#6b6b70]">
      <span>Question 3 of 10</span>
      <span>Retrieval</span>
    </div>
    <div className="mt-2 h-1.5 rounded-full bg-[#f0f0f1]">
      <div className="h-1.5 w-[30%] rounded-full bg-[#141414]" />
    </div>
    <div className="mt-[18px] text-[19px] font-semibold leading-[1.35]">
      A student recalls more when tested in the room they studied in. Which principle explains this?
    </div>
    <div className="mt-4 flex flex-col gap-2 text-[15px]">
      <div className="rounded-xl px-3.5 py-3 shadow-[inset_0_0_0_1px_#e4e4e7]">Serial position effect</div>
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#E5F0FF] px-3.5 py-3 font-semibold text-[#0058c4] shadow-[inset_0_0_0_1.5px_#007AFF]">
        Encoding specificity <CheckIcon />
      </div>
      <div className="rounded-xl px-3.5 py-3 shadow-[inset_0_0_0_1px_#e4e4e7]">Proactive interference</div>
    </div>
    <div className="mt-3.5 rounded-xl bg-[#F2F7FF] px-3.5 py-3 text-sm leading-[1.5]">
      <span className="font-bold text-[#0058c4]">Why:</span> recall is strongest when the cues at test match the cues at
      learning, and the room is one of those cues.
    </div>
    <div className="mt-3.5 flex justify-end">
      <Chip dark>Next question</Chip>
    </div>
  </>
);

const EXAM_TOPICS = [
  { topic: 'Retrieval', score: '2 of 6', pct: 33, color: '#E5484D' },
  { topic: 'Long-term memory', score: '6 of 9', pct: 66, color: '#F5A524' },
  { topic: 'Working memory', score: '15 of 15', pct: 100, color: '#1a9e55' },
];

const ExamPanel = () => (
  <>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="text-[13px] text-[#6b6b70]">Mock exam · PSY 201 · 30 questions</div>
        <div className="mt-1.5 bg-[linear-gradient(135deg,#A92580,#F7BC00)] bg-clip-text text-[44px] font-bold tracking-[-0.02em] text-transparent">
          23 / 30
        </div>
        <div className="mt-0.5 text-sm text-[#6b6b70]">Finished in 26 of 30 minutes</div>
      </div>
      <Chip dark>Review mistakes</Chip>
    </div>
    <div className="mt-[22px] text-sm font-semibold">Topics to revisit</div>
    <div className="mt-2.5 flex flex-col gap-2.5 text-sm">
      {EXAM_TOPICS.map((row) => (
        <div key={row.topic}>
          <div className="flex justify-between">
            <span>{row.topic}</span>
            <span className="text-[#6b6b70]">{row.score}</span>
          </div>
          <div className="mt-[5px] h-1.5 rounded-full bg-[#f0f0f1]">
            <div className="h-1.5 rounded-full" style={{ width: `${row.pct}%`, background: row.color }} />
          </div>
        </div>
      ))}
    </div>
  </>
);

const TutorPanel = () => (
  <div className="flex flex-col gap-2.5 text-[15px] leading-[1.5]">
    <div className="max-w-[75%] self-end rounded-[16px_16px_4px_16px] bg-[#007AFF] px-3.5 py-2.5 text-white">
      I keep mixing up proactive and retroactive interference.
    </div>
    <div className="max-w-[85%] rounded-[16px_16px_16px_4px] bg-[#f4f4f5] px-3.5 py-3">
      Proactive: old learning blocks new (your old phone number gets in the way). Retroactive: new learning blocks old.
      Want a 5-question quiz on just this?
    </div>
    <SlideCitation className="text-xs">Lecture 4 · slide 9</SlideCitation>
    <div className="flex flex-wrap gap-2">
      <Chip>Yes, quiz me</Chip>
      <Chip>Simpler please</Chip>
      <Chip>Show the slide</Chip>
    </div>
    <div className="mt-3.5 flex h-11 items-center justify-between rounded-xl pl-3.5 pr-2 text-sm text-[#8e8e93] shadow-[inset_0_0_0_1px_#e4e4e7]">
      Ask about this lesson…
      <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#141414] text-white">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </span>
    </div>
  </div>
);

const MODE_PANELS = { lesson: LessonPanel, quiz: QuizPanel, exam: ExamPanel, tutor: TutorPanel };

export const StudyModesSection = ({ activeMode, onSelect }) => {
  const current = MODES.find((mode) => mode.id === activeMode) || MODES[0];
  const Panel = MODE_PANELS[current.id];

  return (
    <section id="modes" className="mt-24 scroll-mt-20 bg-[#141414] px-5 py-[72px] text-white md:mt-40 md:py-[120px]">
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={`${SECTION_HEADING} max-w-[560px]`}>One topic. Four ways to study it.</h2>
          <div role="tablist" aria-label="Study modes" className="flex flex-wrap gap-2">
            {MODES.map((mode) => {
              const selected = mode.id === current.id;
              return (
                <button
                  key={mode.id}
                  id={`mode-tab-${mode.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="mode-panel"
                  onClick={() => onSelect(mode.id)}
                  className={`h-11 cursor-pointer rounded-full border-0 px-[18px] text-[15px] font-semibold transition-colors ${
                    selected ? 'bg-white text-[#141414]' : 'bg-[#26262b] text-[#d4d4d8] hover:bg-[#323238]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6 rounded-[32px] bg-[#1f1f23] p-5 md:gap-10 md:p-10">
          <div className="max-w-[360px] flex-[1_1_280px]">
            <div className="text-sm font-semibold text-[#a1a1aa]">{current.kicker}</div>
            <h3 className="cp-display m-0 mt-2 text-[28px] font-bold leading-[1.2]">{current.title}</h3>
            <p className="mt-3 text-base leading-[1.55] text-[#c4c4cc]">{current.body}</p>
          </div>
          <div
            id="mode-panel"
            role="tabpanel"
            aria-labelledby={`mode-tab-${current.id}`}
            className="min-h-[340px] flex-[999_1_420px] rounded-[20px] bg-white p-7 text-[#141414] shadow-[0_8px_24px_rgba(0,0,0,0.04)]"
          >
            <Panel />
          </div>
        </div>
      </div>
    </section>
  );
};
