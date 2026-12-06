import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  Flame,
  Gamepad2,
  Globe,
  Newspaper,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { useReBot } from '../context/ReBotContext';
import { EbookItem } from '../types/rebot';

const QUIZ_QUESTIONS = [
  {
    q: 'Which plastic stream is cleanest for PET bottle recycling kiosks?',
    options: ['Rinsed, empty PET bottles', 'Food-soiled wrappers', 'Mixed e-waste'],
    answer: 0,
  },
  {
    q: 'Why does ReBot use a time-bound kiosk QR link before recording drop-offs?',
    options: ['To link your session to a specific machine', 'To charge a monthly subscription', 'To skip point tracking'],
    answer: 0,
  },
  {
    q: 'What makes a deep-work sprint more effective over a semester?',
    options: ['Timed blocks paired with honest review', 'Unchecked multitasking all day', 'Skipping breaks until burnout'],
    answer: 0,
  },
];

const FOCUS_PRESETS = [
  { label: '15m', seconds: 15 * 60 },
  { label: '25m', seconds: 25 * 60 },
  { label: '45m', seconds: 45 * 60 },
];

const LIVE_BROWSER_GAMES = [
  {
    id: 'game-2048',
    title: '2048 Logic Puzzle',
    category: 'Strategy & Numbers',
    description: 'Classic open-source sliding tile logic game in your browser.',
    url: 'https://play2048.co/',
  },
  {
    id: 'game-lichess',
    title: 'Lichess Instant Chess',
    category: 'Tactics & Board',
    description: 'Play free ad-free chess puzzles or instant matches against Stockfish.',
    url: 'https://lichess.org/training',
  },
  {
    id: 'game-sudoku',
    title: 'Web Sudoku Daily',
    category: 'Focus & Deduction',
    description: 'Clean number-grid puzzles to sharpen pattern recognition.',
    url: 'https://www.websudoku.com/',
  },
  {
    id: 'game-seterra',
    title: 'Seterra World Geography',
    category: 'Earth & Maps Quiz',
    description: 'Interactive map quizzes covering countries, rivers, and ecosystems.',
    url: 'https://www.geoguessr.com/seterra',
  },
];

const CURATED_ARTICLES = [
  {
    id: 'art-circular',
    title: 'What Is a Circular Economy?',
    source: 'Ellen MacArthur Foundation',
    topic: 'Circular Systems',
    summary: 'How designing out waste and keeping materials in use regenerates natural systems.',
    url: 'https://www.ellenmacarthurfoundation.org/topics/circular-economy-introduction/overview',
  },
  {
    id: 'art-unep',
    title: 'Beat Plastic Pollution — Global Action Guide',
    source: 'UN Environment Programme (UNEP)',
    topic: 'Policy & Impact',
    summary: 'Data-backed global strategies for cutting single-use plastic leakage and scaling reuse.',
    url: 'https://www.unep.org/interactives/beat-plastic-pollution/',
  },
  {
    id: 'art-nasa',
    title: 'Vital Signs of the Planet — Live Climate Data',
    source: 'NASA Climate',
    topic: 'Earth Telemetry',
    summary: 'Real-time satellite measurements of atmospheric CO₂, global temperature, and ice sheets.',
    url: 'https://climate.nasa.gov/',
  },
  {
    id: 'art-gutenberg',
    title: 'Project Gutenberg — 70,000+ Free E-Books',
    source: 'Project Gutenberg',
    topic: 'Open Library',
    summary: 'Browse and download full public-domain literature, philosophy, and science books free.',
    url: 'https://www.gutenberg.org/ebooks/search/?sort_order=downloads',
  },
];

export const GrowPage: React.FC = () => {
  const {
    habits,
    toggleHabit,
    addHabit,
    deleteHabit,
    ebooks,
    liveBooks,
    liveBooksLoading,
    liveBooksError,
    fetchLiveEbooks,
    completedBookIds,
    markBookCompleted,
    addCustomEbook,
    tttScore,
    recordTttResult,
    resetTttScore,
    pushAlert,
    growVoiceAction,
  } = useReBot();

  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [cadence, setCadence] = useState<'Daily' | 'Weekly'>('Daily');

  const [bookSearch, setBookSearch] = useState('');
  const [activeBook, setActiveBook] = useState<EbookItem | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [showAddBook, setShowAddBook] = useState(false);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookCategory, setBookCategory] = useState('Study & Craft');
  const [bookChapterTitle, setBookChapterTitle] = useState('Chapter 1: Core Notes');
  const [bookChapterBody, setBookChapterBody] = useState('');

  const [selectedPresetSecs, setSelectedPresetSecs] = useState(25 * 60);
  const [focusSecs, setFocusSecs] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [roundRecorded, setRoundRecorded] = useState(false);

  const [articleQuery, setArticleQuery] = useState('Circular economy');
  const [liveArticle, setLiveArticle] = useState<{
    title: string;
    extract: string;
    url: string;
  } | null>(null);
  const [articleLoading, setArticleLoading] = useState(false);

  const fetchLiveArticle = async (topic: string) => {
    const clean = topic.trim() || 'Circular economy';
    setArticleLoading(true);
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean)}`
      );
      if (res.ok) {
        const data = await res.json();
        setLiveArticle({
          title: data.title || clean,
          extract: data.extract || 'Summary loaded from Wikipedia.',
          url:
            data.content_urls?.desktop?.page ||
            `https://en.wikipedia.org/wiki/${encodeURIComponent(clean.replace(/\s+/g, '_'))}`,
        });
      } else {
        setLiveArticle({
          title: clean,
          extract: 'Open the full Wikipedia search results directly using the link below.',
          url: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(clean)}`,
        });
      }
    } catch {
      setLiveArticle({
        title: clean,
        extract: 'Open the live article directly in your browser.',
        url: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(clean)}`,
      });
    } finally {
      setArticleLoading(false);
    }
  };

  const allBooks = [...liveBooks, ...ebooks];

  useEffect(() => {
    if (!growVoiceAction) return;
    if (growVoiceAction.type === 'open_first_book') {
      const candidate = allBooks[0];
      if (candidate) {
        setActiveBook(candidate);
        setChapterIdx(0);
      }
    } else if (growVoiceAction.type === 'search_book' && growVoiceAction.query) {
      setBookSearch(growVoiceAction.query);
      fetchLiveEbooks(growVoiceAction.query).then(() => {
        setActiveBook((prev) => {
          if (prev) return prev;
          const match = [...liveBooks, ...ebooks].find((b) =>
            `${b.title} ${b.author} ${b.category}`.toLowerCase().includes(growVoiceAction.query!.toLowerCase())
          );
          return match || ebooks[0] || null;
        });
        setChapterIdx(0);
      });
    } else if (growVoiceAction.type === 'open_ebooks') {
      if (!activeBook && allBooks.length > 0) {
        setActiveBook(allBooks[0]);
        setChapterIdx(0);
      }
    } else if (growVoiceAction.type === 'focus') {
      setFocusRunning(true);
    } else if (growVoiceAction.type === 'next_chapter' && activeBook) {
      setChapterIdx((c) => Math.min(activeBook.chapters.length - 1, c + 1));
    } else if (growVoiceAction.type === 'prev_chapter' && activeBook) {
      setChapterIdx((c) => Math.max(0, c - 1));
    } else if (growVoiceAction.type === 'mark_finished' && activeBook) {
      markBookCompleted(activeBook.id);
    }
  }, [growVoiceAction]);


  useEffect(() => {
    if (!focusRunning) return;
    const t = window.setInterval(() => {
      setFocusSecs((s) => {
        if (s <= 1) {
          setFocusRunning(false);
          setSessionsCompleted((n) => n + 1);
          pushAlert('Focus sprint finished! Take a short breather or start another block.');
          return selectedPresetSecs;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusRunning, selectedPresetSecs, pushAlert]);

  const selectPreset = (secs: number) => {
    setFocusRunning(false);
    setSelectedPresetSecs(secs);
    setFocusSecs(secs);
  };

  const checkWinner = (sq: (string | null)[]): 'X' | 'O' | 'Draw' | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (const [a, b, c] of lines) {
      if (sq[a] && sq[a] === sq[b] && sq[a] === sq[c]) return sq[a] as 'X' | 'O';
    }
    return sq.every(Boolean) ? 'Draw' : null;
  };

  const chooseBotMove = (sq: (string | null)[]): number => {
    const empty = sq.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
    if (empty.length === 0) return -1;
    for (const idx of empty) {
      const copy = [...sq];
      copy[idx] = 'O';
      if (checkWinner(copy) === 'O') return idx;
    }
    for (const idx of empty) {
      const copy = [...sq];
      copy[idx] = 'X';
      if (checkWinner(copy) === 'X') return idx;
    }
    if (sq[4] === null) return 4;
    return empty[0];
  };

  const tttWinner = checkWinner(board);

  useEffect(() => {
    if (tttWinner && !roundRecorded) {
      recordTttResult(tttWinner);
      setRoundRecorded(true);
    }
  }, [tttWinner, roundRecorded, recordTttResult]);

  const handleSquare = (idx: number) => {
    if (board[idx] || tttWinner) return;
    const afterX = [...board];
    afterX[idx] = 'X';
    const winAfterX = checkWinner(afterX);
    if (winAfterX) {
      setBoard(afterX);
      return;
    }
    const botIdx = chooseBotMove(afterX);
    if (botIdx !== -1) {
      afterX[botIdx] = 'O';
    }
    setBoard(afterX);
  };

  const resetTttBoard = () => {
    setBoard(Array(9).fill(null));
    setRoundRecorded(false);
  };

  const handleAnswer = (optIdx: number) => {
    if (answered !== null) return;
    setAnswered(optIdx);
    if (optIdx === QUIZ_QUESTIONS[qIndex].answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizCompleted(true);
      return;
    }
    setAnswered(null);
    setQIndex((i) => i + 1);
  };

  const restartQuiz = () => {
    setQIndex(0);
    setScore(0);
    setAnswered(null);
    setQuizCompleted(false);
  };

  const openBook = (book: EbookItem) => {
    setActiveBook(book);
    setChapterIdx(0);
  };

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookChapterBody.trim()) return;
    const words = bookChapterBody.trim().split(/\s+/).length;
    const mins = Math.max(2, Math.ceil(words / 120));
    addCustomEbook({
      title: bookTitle.trim(),
      author: bookAuthor.trim() || 'Personal Note',
      category: bookCategory.trim() || 'Study & Craft',
      readTime: `${mins} min read`,
      summary: bookChapterBody.trim().slice(0, 130) + (bookChapterBody.trim().length > 130 ? '...' : ''),
      chapters: [
        {
          heading: bookChapterTitle.trim() || 'Chapter 1',
          body: bookChapterBody.trim(),
        },
      ],
    });
    setBookTitle('');
    setBookAuthor('');
    setBookChapterBody('');
    setShowAddBook(false);
  };

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-[#248A3D]" /> Daily & Weekly Habits
            </h1>
            <span className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              {habits.filter((h) => h.completedToday).length}/{habits.length} done
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addHabit(newHabitTitle, cadence);
              setNewHabitTitle('');
            }}
            className="mt-4 flex flex-wrap gap-2"
          >
            <input
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              placeholder="Add a habit..."
              className="flex-1 min-w-[160px] rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3 py-2 text-xs"
            />
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value as 'Daily' | 'Weekly')}
              className="rounded-xl border border-black/[0.12] dark:border-white/15 px-2.5 py-2 text-xs bg-white dark:bg-[#000000]"
            >
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
            </select>
            <button type="submit" className="rounded-xl bg-[#34C759] px-3.5 py-2 text-xs font-medium text-white">
              Add
            </button>
          </form>

          <div className="mt-4 divide-y divide-[#202822]/10 dark:divide-white/10">
            {habits.map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => toggleHabit(h.id)}
                  className="text-left flex items-center gap-2.5 flex-1"
                >
                  <input
                    type="checkbox"
                    checked={h.completedToday}
                    onChange={() => {}}
                    className="rounded accent-[#176B45]"
                  />
                  <span className={h.completedToday ? 'line-through text-[#6E6E73] dark:text-[#98989D]' : ''}>{h.title}</span>
                </button>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs text-[#6E6E73] dark:text-[#98989D]">
                    <Flame className="w-3.5 h-3.5 text-amber-600" /> {h.streak} · {h.cadence}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteHabit(h.id)}
                    aria-label={`Delete ${h.title}`}
                    className="text-[#6E6E73] dark:text-[#98989D] hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Timer className="w-5 h-5 text-[#248A3D]" /> Focus Sprint Timer
              </h2>
              <span className="text-xs text-[#6E6E73] dark:text-[#98989D]">Completed: {sessionsCompleted}</span>
            </div>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-1">
              Calm deep-work interval for study, reading, or project building.
            </p>

            <div className="mt-3 flex gap-1.5">
              {FOCUS_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectPreset(p.seconds)}
                  className={`rounded-xl px-3 py-1 text-xs font-medium transition ${
                    selectedPresetSecs === p.seconds
                      ? 'bg-[#34C759]/12 dark:bg-[#30D158]/16 text-[#248A3D] dark:text-[#30D158]'
                      : 'bg-[#F2F2F7] dark:bg-white/5 text-[#6E6E73] dark:text-[#98989D]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-6 text-center">
              <div className="text-4xl font-mono font-bold">
                {Math.floor(focusSecs / 60).toString().padStart(2, '0')}:
                {(focusSecs % 60).toString().padStart(2, '0')}
              </div>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFocusRunning((r) => !r)}
                  className="rounded-xl bg-[#34C759] px-4 py-2 text-xs font-medium text-white"
                >
                  {focusRunning ? 'Pause' : 'Start Focus'}
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset(selectedPresetSecs)}
                  className="rounded-xl border border-black/[0.12] dark:border-white/15 px-4 py-2 text-xs"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#248A3D]" /> Live Free E-Book Library
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-1">
              Fetches free public-domain books live from Project Gutenberg (Gutendex) alongside built-in & custom study books.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchLiveEbooks(bookSearch)}
              className="inline-flex items-center gap-1 rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-2 text-xs font-medium"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${liveBooksLoading ? 'animate-spin' : ''}`} /> Refresh Live
            </button>
            <button
              type="button"
              onClick={() => setShowAddBook((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3.5 py-2 text-xs font-semibold text-[#248A3D] dark:text-[#30D158]"
            >
              <Plus className="w-3.5 h-3.5" /> {showAddBook ? 'Close Editor' : 'Add E-Book'}
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchLiveEbooks(bookSearch);
          }}
          className="mt-4 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6E6E73] dark:text-[#98989D] absolute left-3 top-2.5" />
            <input
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder="Search live free books (e.g. philosophy, science, adventure, Austen)..."
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent pl-9 pr-3.5 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={liveBooksLoading}
            className="rounded-xl bg-[#34C759] px-4 py-2 text-xs font-medium text-white"
          >
            {liveBooksLoading ? 'Searching...' : 'Search Free Books'}
          </button>
        </form>

        {liveBooksError && (
          <p className="mt-2 text-xs text-amber-700">{liveBooksError}</p>
        )}

        {showAddBook && (
          <form onSubmit={handleCreateBook} className="mt-4 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Book title *"
                required
                className="rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3 py-2 text-xs"
              />
              <input
                value={bookAuthor}
                onChange={(e) => setBookAuthor(e.target.value)}
                placeholder="Author"
                className="rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3 py-2 text-xs"
              />
              <input
                value={bookCategory}
                onChange={(e) => setBookCategory(e.target.value)}
                placeholder="Category"
                className="rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3 py-2 text-xs"
              />
            </div>
            <input
              value={bookChapterTitle}
              onChange={(e) => setBookChapterTitle(e.target.value)}
              placeholder="First chapter heading"
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={bookChapterBody}
              onChange={(e) => setBookChapterBody(e.target.value)}
              placeholder="Paste or write reading passage *"
              required
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3 py-2 text-xs"
            />
            <button type="submit" className="rounded-xl bg-[#34C759] px-4 py-2 text-xs font-medium text-white">
              Save to Library
            </button>
          </form>
        )}

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {allBooks.map((book) => {
            const isFinished = completedBookIds.includes(book.id);
            return (
              <div
                key={book.id}
                className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-[#007AFF] dark:text-[#0A84FF] truncate">
                      {book.category} · {book.readTime}
                    </span>
                    {isFinished && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#248A3D] shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Finished
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-semibold text-sm line-clamp-2">{book.title}</h3>
                  <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{book.author}</p>
                  <p className="mt-2 text-xs text-[#6E6E73] dark:text-[#98989D]">{book.summary}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openBook(book)}
                    className="flex-1 rounded-xl bg-[#34C759]/12 dark:bg-[#30D158]/16 py-2 text-xs font-semibold text-[#248A3D] dark:text-[#30D158]"
                  >
                    {isFinished ? 'Read Again' : 'Read E-Book'}
                  </button>
                  <a
                    href={
                      book.sourceUrl ||
                      `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(book.title)}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    title="Open Full Free E-Book Online"
                    aria-label={`Open full free text for ${book.title}`}
                    className="rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-2 text-xs inline-flex items-center gap-1 font-medium hover:border-[#34C759]"
                  >
                    <span>Web</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {activeBook && (
          <div className="mt-6 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 border border-[#176B45]/25 p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-bold text-base">{activeBook.title}</h3>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                  {activeBook.author} · {activeBook.readTime} · Chapter {chapterIdx + 1} of{' '}
                  {activeBook.chapters.length}
                </p>
              </div>
              <button type="button" onClick={() => setActiveBook(null)} aria-label="Close reader">
                <X className="w-4 h-4 text-[#6E6E73] dark:text-[#98989D]" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-[#248A3D]">
                {activeBook.chapters[chapterIdx]?.heading}
              </h4>
              <p className="text-sm leading-relaxed">{activeBook.chapters[chapterIdx]?.body}</p>
            </div>

            <div className="pt-3 border-t border-black/[0.08] dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={chapterIdx === 0}
                  onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-black/[0.12] dark:border-white/15 disabled:opacity-40 px-3 py-1.5 text-xs"
                >
                  Previous Chapter
                </button>
                <button
                  type="button"
                  disabled={chapterIdx >= activeBook.chapters.length - 1}
                  onClick={() => setChapterIdx((i) => Math.min(activeBook.chapters.length - 1, i + 1))}
                  className="rounded-xl border border-black/[0.12] dark:border-white/15 disabled:opacity-40 px-3 py-1.5 text-xs"
                >
                  Next Chapter
                </button>
                {activeBook.sourceUrl && (
                  <a
                    href={activeBook.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-1.5 text-xs font-medium"
                  >
                    Full Free Text <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => markBookCompleted(activeBook.id)}
                className="rounded-xl bg-[#34C759] px-3.5 py-1.5 text-xs font-medium text-white"
              >
                {completedBookIds.includes(activeBook.id) ? 'Completed ✓' : 'Mark Book Finished'}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">Quick Eco & Systems Quiz</h2>
            <span className="text-xs font-medium text-[#248A3D]">
              Score: {score}/{QUIZ_QUESTIONS.length}
            </span>
          </div>

          {quizCompleted ? (
            <div className="rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 p-4 space-y-2">
              <p className="text-sm font-semibold text-[#248A3D] dark:text-[#30D158]">
                Quiz Complete! Final Score: {score} / {QUIZ_QUESTIONS.length}
              </p>
              <button
                type="button"
                onClick={restartQuiz}
                className="inline-flex items-center gap-1 rounded-xl bg-[#34C759] px-3.5 py-2 text-xs font-medium text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Play Again
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Question {qIndex + 1} of {QUIZ_QUESTIONS.length}
              </p>
              <p className="text-sm font-medium">{QUIZ_QUESTIONS[qIndex].q}</p>
              <div className="space-y-2">
                {QUIZ_QUESTIONS[qIndex].options.map((opt, idx) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => handleAnswer(idx)}
                    className={`w-full text-left rounded-xl border px-3.5 py-2 text-xs transition ${
                      answered !== null && idx === QUIZ_QUESTIONS[qIndex].answer
                        ? 'bg-[#34C759]/12 border-[#176B45] text-[#248A3D] font-semibold'
                        : answered === idx
                        ? 'bg-red-50 border-red-300 text-red-900'
                        : 'border-black/[0.12] dark:border-white/15'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={answered === null}
                onClick={handleNextQuestion}
                className="rounded-xl bg-[#202822] dark:bg-[#34C759] disabled:opacity-40 px-4 py-2 text-xs font-medium text-white"
              >
                {qIndex + 1 >= QUIZ_QUESTIONS.length ? 'Finish Quiz' : 'Next Question'}
              </button>
            </>
          )}
        </div>

        <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-base flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[#248A3D]" /> Tic-Tac-Toe (You: X vs Bot: O)
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={resetTttBoard} className="text-[#007AFF] dark:text-[#0A84FF] font-medium">
                New Round
              </button>
              <button type="button" onClick={resetTttScore} className="text-[#6E6E73] dark:text-[#98989D] hover:text-[#1C1C1E]">
                Reset Score
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#6E6E73] dark:text-[#98989D]">
            <span>
              {tttWinner
                ? tttWinner === 'Draw'
                  ? 'Result: Draw'
                  : `Winner: ${tttWinner === 'X' ? 'You (X)' : 'Bot (O)'}`
                : 'Your turn (X)'}
            </span>
            <span>
              Wins — X: <strong>{tttScore.x}</strong> · O: <strong>{tttScore.o}</strong> · Draws:{' '}
              <strong>{tttScore.draws}</strong>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 max-w-[210px]">
            {board.map((cell, i) => (
              <button
                type="button"
                key={i}
                onClick={() => handleSquare(i)}
                className="h-16 rounded-xl border border-black/[0.12] dark:border-white/15 bg-[#F2F2F7] dark:bg-white/5 text-lg font-bold"
              >
                {cell}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[#007AFF] dark:text-[#0A84FF]" /> Live Articles &amp; Knowledge Hub
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-1">
              Read curated sustainability &amp; science articles or look up any live Wikipedia article summary with direct source URL.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLiveArticle(articleQuery);
            }}
            className="flex gap-2 w-full sm:w-auto"
          >
            <input
              value={articleQuery}
              onChange={(e) => setArticleQuery(e.target.value)}
              placeholder="Search live article topic..."
              className="flex-1 sm:w-56 rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={articleLoading}
              className="rounded-xl bg-[#007AFF] dark:bg-[#0A84FF] px-3.5 py-2 text-xs font-semibold text-white"
            >
              {articleLoading ? 'Loading...' : 'Fetch Article'}
            </button>
          </form>
        </div>

        {liveArticle && (
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 border border-[#007AFF]/25 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm">{liveArticle.title}</h3>
              <a
                href={liveArticle.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF]"
              >
                Read Full Article <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-xs leading-relaxed text-[#6E6E73] dark:text-[#98989D]">{liveArticle.extract}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {CURATED_ARTICLES.map((art) => (
            <a
              key={art.id}
              href={art.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-4 hover:border-[#34C759] transition flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-[11px] font-semibold text-[#248A3D] dark:text-[#30D158]">
                  {art.topic} · {art.source}
                </span>
                <h3 className="mt-1 font-semibold text-sm">{art.title}</h3>
                <p className="mt-1.5 text-xs text-[#6E6E73] dark:text-[#98989D]">{art.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                Open Real Article <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-4">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#248A3D]" /> Live Brain &amp; Strategy Games
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-1">
            Launch real free web games in a new tab between study and recycling sprints.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LIVE_BROWSER_GAMES.map((g) => (
            <a
              key={g.id}
              href={g.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-4 hover:border-[#007AFF] transition flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-[11px] font-medium text-[#007AFF] dark:text-[#0A84FF]">{g.category}</span>
                <h3 className="mt-1 font-semibold text-sm">{g.title}</h3>
                <p className="mt-1.5 text-xs text-[#6E6E73] dark:text-[#98989D]">{g.description}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#248A3D] dark:text-[#30D158]">
                Play Live Game <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
