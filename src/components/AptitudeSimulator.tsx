import React, { useState, useEffect, useRef } from 'react';
import { SIMULATOR_QUESTIONS, SimulatorQuestion } from '../data/simulatorData';
import { soundEngine } from '../utils/audio';
import { evaluateSimulatorScore } from '../utils/tacticalLogic';
import {
  Timer,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  Shield,
  ArrowRight,
  Flame,
  Clock,
  Eye,
  Maximize2,
  X,
} from 'lucide-react';
import { ItemImage } from './ItemImage';
import { ModalShell } from './ModalShell';

interface AptitudeSimulatorProps {
  onClose?: () => void;
}

interface SimulatorAttempt {
  date: string;
  score: number;
  total: number;
  percent: number;
}

const HISTORY_KEY = 'gobdarmy_simulator_history_v1';

// Fisher–Yates shuffle so every attempt presents the questions in a new order.
function shuffleQuestions(list: SimulatorQuestion[]): SimulatorQuestion[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const AptitudeSimulator: React.FC<AptitudeSimulatorProps> = ({ onClose }) => {
  const [questions, setQuestions] = useState<SimulatorQuestion[]>(() =>
    shuffleQuestions(SIMULATOR_QUESTIONS)
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(questions[0].timeLimitSeconds);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [userAnswers, setUserAnswers] = useState<Array<{ questionId: string; selected: number; correct: boolean }>>([]);
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [history, setHistory] = useState<SimulatorAttempt[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const savedAttemptRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [tabHidden, setTabHidden] = useState(false);

  const currentQ: SimulatorQuestion = questions[currentQuestionIndex];
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Pause the countdown while the tab is hidden (returning to a timed-out
  // question you never saw is not a fair test).
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Bring the evaluation result into view after answering (mobile: the
  // feedback + Next button sit below the options).
  useEffect(() => {
    if (!isAnswerSubmitted) return;
    const id = window.setTimeout(() =>
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    return () => window.clearTimeout(id);
  }, [isAnswerSubmitted, currentQuestionIndex]);

  // Sync soundEngine enabled state
  useEffect(() => {
    soundEngine.enabled = soundEnabled;
  }, [soundEnabled]);

  // Main countdown timer loop
  useEffect(() => {
    if (!isTimerRunning || isAnswerSubmitted || isExamCompleted || enlargedImage || tabHidden) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time expired
          handleTimeout();
          return 0;
        }

        // Timer alerts
        if (prev <= 7) {
          // Urgent warning beep
          soundEngine.playTimerWarningAlert();
        } else {
          // Subtle ticking sound
          soundEngine.playTimerTick();
        }

        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, isAnswerSubmitted, isExamCompleted, currentQuestionIndex, enlargedImage, tabHidden]);

  const handleTimeout = () => {
    if (isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);
    soundEngine.playTaskError();
    setUserAnswers((prev) => [
      ...prev,
      { questionId: currentQ.id, selected: -1, correct: false },
    ]);
  };

  const handleSelectOption = (index: number) => {
    if (isAnswerSubmitted) return;
    soundEngine.playClick();
    setSelectedOption(index);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);

    const isCorrect = selectedOption === currentQ.correctAnswerIndex;
    if (isCorrect) {
      soundEngine.playTaskComplete();
    } else {
      soundEngine.playTaskError();
    }

    setUserAnswers((prev) => [
      ...prev,
      { questionId: currentQ.id, selected: selectedOption, correct: isCorrect },
    ]);
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setTimeLeft(questions[currentQuestionIndex + 1].timeLimitSeconds);
      setIsTimerRunning(true);
    } else {
      // Completed Exam
      setIsExamCompleted(true);
      soundEngine.playExamCompletionFanfare();
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    const reshuffled = shuffleQuestions(SIMULATOR_QUESTIONS);
    setQuestions(reshuffled);
    savedAttemptRef.current = false;
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setTimeLeft(reshuffled[0].timeLimitSeconds);
    setIsTimerRunning(true);
    setUserAnswers([]);
    setIsExamCompleted(false);
  };

  const { totalScore, scorePercent, assessmentLabel, streamRecommendation } = evaluateSimulatorScore(
    userAnswers,
    questions.length
  );

  // Save this attempt once, when the exam completes.
  useEffect(() => {
    if (!isExamCompleted || savedAttemptRef.current) return;
    savedAttemptRef.current = true;
    const attempt: SimulatorAttempt = {
      date: new Date().toISOString(),
      score: totalScore,
      total: questions.length,
      percent: scorePercent,
    };
    setHistory((prev) => {
      const next = [attempt, ...prev].slice(0, 10);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures.
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExamCompleted]);

  const bestPercent = Math.max(0, ...history.map((h) => h.percent), isExamCompleted ? scorePercent : 0);

  // Per-category score breakdown for the scorecard.
  const categoryStats = questions.map((q) => q.category).filter((c, i, arr) => arr.indexOf(c) === i).map((category) => {
    const qs = questions.filter((q) => q.category === category);
    const correct = userAnswers.filter((a) => {
      const q = questions.find((qq) => qq.id === a.questionId);
      return q && q.category === category && a.correct;
    }).length;
    return { category, correct, total: qs.length };
  });

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage failures.
    }
  };

  return (
    <div ref={rootRef} className="rounded-2xl bg-[#090f0c] border border-stone-800 overflow-clip shadow-2xl relative scroll-mt-4">
      {/* Top Simulator HUD Bar */}
      <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 sm:gap-4 p-3 sm:p-4 sm:px-6 bg-[#0c1511]/95 backdrop-blur-md border-b border-stone-800">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="hidden min-[420px]:block p-2 rounded-xl bg-emerald-950/80 border border-emerald-800/60 text-[#c5a059]">
            <Shield className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="hidden sm:block text-[10px] font-mono uppercase tracking-widest text-emerald-400">
              ISSB Armed Forces Selection Board Simulator
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-100 font-display leading-snug">
              Officer Aptitude & Reaction Exam (Real-Time Mode)
            </h3>
          </div>
        </div>

        {/* Status HUD & Controls */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {/* Sound Toggle */}
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) soundEngine.playClick();
            }}
            className={`min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                : 'bg-stone-900 text-stone-500 border-stone-800'
            }`}
            title={soundEnabled ? 'Mute Audio Alerts' : 'Enable Audio Alerts'}
            aria-label={soundEnabled ? 'Mute audio alerts' : 'Enable audio alerts'} aria-pressed={soundEnabled}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden min-[420px]:inline font-mono text-[11px]">{soundEnabled ? 'Audio Alert: ON' : 'Muted'}</span>
          </button>

          {/* Real-Time Countdown Badge */}
          {!isExamCompleted && (
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono text-xs transition-all ${
                timeLeft <= 7
                  ? 'bg-rose-950/80 border-rose-600 text-rose-300 animate-pulse font-bold'
                  : 'bg-stone-900 border-stone-700 text-[#c5a059]'
              }`}
            >
              <Timer className={`w-4 h-4 ${timeLeft <= 7 ? 'text-rose-400' : 'text-[#c5a059]'}`} />
              <span>
                00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
              </span>
              {(enlargedImage || tabHidden) && <span className="text-[10px] uppercase">Paused</span>}
            </div>
          )}
        </div>
      </div>

      {/* Main Examination Viewport */}
      {!isExamCompleted ? (
        <div className="p-4 sm:p-8 space-y-6">
          {/* Progress Strip */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-400 font-mono">
              <span className="text-emerald-400 uppercase">
                Challenge {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span>{currentQ.category}</span>
            </div>
            <div className="w-full h-1.5 bg-stone-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                }}
              />
            </div>
            <p className="text-[11px] text-stone-500">
              Practice only — this simulator is not an official ISSB test and does not predict selection. Question order is shuffled on every attempt.
            </p>
          </div>

          {/* Question Scenario & Image Presentation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Realistic Military Reference Image if present */}
            {currentQ.image && (
              <div className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-black/60 border border-stone-800 group aspect-video sm:aspect-4/3 flex items-center justify-center">
                <ItemImage
                  variant="equipment"
                  src={currentQ.image}
                  alt={currentQ.question}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105 transition-transform duration-500"
                />
                {currentQ.imageCredit && (
                  <div className="absolute bottom-3 left-3 max-w-[65%] rounded-lg bg-black/75 px-2.5 py-1 text-[10px] leading-snug text-stone-300">
                    {currentQ.imageCredit}
                  </div>
                )}
                <button
                  onClick={() => setEnlargedImage(currentQ.image || null)}
                  className="min-h-11 absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-sm border border-stone-700 text-[11px] text-stone-200 hover:text-white"
                  title="Enlarge Tactical Reference"
                >
                  <Maximize2 className="w-3 h-3 text-[#c5a059]" />
                  <span>Enlarge</span>
                </button>
              </div>
            )}

            {/* Right: Question Text and Scenario */}
            <div className={currentQ.image ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
              {currentQ.scenario && (
                <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-300 leading-relaxed italic">
                  <span className="text-[#c5a059] font-semibold not-italic">Tactical Context: </span>
                  {currentQ.scenario}
                </div>
              )}

              <h4 className="text-base sm:text-lg font-bold text-stone-100 font-display leading-snug">
                {currentQ.question}
              </h4>

              {/* Options */}
              <div className="space-y-2.5 pt-2">
                {currentQ.options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctAnswerIndex;

                  let optionStyle =
                    'bg-stone-900/80 border-stone-800 text-stone-200 hover:bg-stone-800 hover:border-stone-700';

                  if (isAnswerSubmitted) {
                    if (isCorrect) {
                      optionStyle = 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-semibold';
                    } else if (isSelected && !isCorrect) {
                      optionStyle = 'bg-rose-950/80 border-rose-600 text-rose-200';
                    } else {
                      optionStyle = 'bg-stone-900/40 border-stone-800/60 text-stone-500 opacity-60';
                    }
                  } else if (isSelected) {
                    optionStyle =
                      'bg-emerald-950/70 border-emerald-500 text-emerald-200 font-semibold shadow-md';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={isAnswerSubmitted}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-stone-800 border border-stone-700 flex items-center justify-center font-mono text-[11px] font-bold text-stone-300 shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="leading-relaxed">{option}</span>
                      </div>

                      {isAnswerSubmitted && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {isAnswerSubmitted && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Feedback Explanation */}
              {isAnswerSubmitted && (
                <div ref={feedbackRef} className="scroll-mt-28 p-4 rounded-xl bg-[#07110b] border border-emerald-800/50 text-xs space-y-1 animate-fadeIn">
                  <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    <span>Officer Evaluation Briefing:</span>
                  </div>
                  <p className="text-stone-300 leading-relaxed">{currentQ.explanation}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-between border-t border-stone-800">
                {!isAnswerSubmitted ? (
                  <button
                    onClick={handleConfirmAnswer}
                    disabled={selectedOption === null}
                    className="min-h-11 px-6 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d4af37] text-stone-950 text-xs font-bold transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Lock In Tactical Decision
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    className="min-h-11 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer ml-auto"
                  >
                    <span>
                      {currentQuestionIndex + 1 < questions.length
                        ? 'Next Challenge'
                        : 'Review Final Assessment'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Final Assessment Scorecard */
        <div className="p-5 sm:p-10 text-center space-y-8 animate-fadeIn">
          <div className="max-w-md mx-auto space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-950/80 border border-emerald-700 flex items-center justify-center text-[#c5a059] mx-auto shadow-xl">
              <Award className="w-8 h-8 text-[#c5a059]" />
            </div>
            <h3 className="text-2xl font-bold text-stone-100 font-display">
              Candidate Performance Evaluation Complete
            </h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              Based on your timed situational judgments, military hierarchy comprehension, and radar bearing calculations:
            </p>
          </div>

          {/* Score Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="text-[11px] font-mono text-stone-500 uppercase">Total Score</div>
              <div className="text-3xl font-extrabold text-[#c5a059] font-mono mt-1">
                {totalScore} / {questions.length}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="text-[11px] font-mono text-stone-500 uppercase">Proficiency</div>
              <div className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">
                {scorePercent}%
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="text-[11px] font-mono text-stone-500 uppercase">Assessment</div>
              <div className="text-sm font-bold text-stone-200 mt-2">
                {assessmentLabel}
              </div>
            </div>
          </div>

          {/* Per-category breakdown */}
          <div className="max-w-2xl mx-auto text-left space-y-2">
            <div className="text-xs font-mono uppercase text-[#c5a059]">Score by Category</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {categoryStats.map((s) => (
                <div key={s.category} className="flex items-center justify-between p-3 rounded-xl bg-stone-900/60 border border-stone-800 text-xs">
                  <span className="text-stone-300">{s.category}</span>
                  <span className="font-mono font-bold text-stone-100">
                    {s.correct} / {s.total}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-stone-400">
              Best score across your attempts: <span className="text-emerald-400 font-semibold">{bestPercent}%</span>
            </p>
          </div>

          {/* Branch Aptitude Recommendation */}
          <div className="p-5 rounded-2xl bg-[#0d1611] border border-stone-800 max-w-2xl mx-auto text-left space-y-2">
            <div className="text-xs font-mono uppercase text-[#c5a059]">
              Commission Stream Recommendation
            </div>
            <div className="text-sm font-semibold text-stone-100">
              {streamRecommendation}
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Official selection at ISSB (Dhaka Cantonment) includes extensive multi-day psychometric tests, physical obstacle testing, and interview boards.
            </p>
            <p className="text-xs text-stone-500 leading-relaxed border-t border-stone-800 pt-2">
              Independent practice tool — this simulator is not an official ISSB assessment and does not predict selection. For full ISSB preparation, see ISSB Bro.
            </p>
          </div>

          {/* Attempt history */}
          {history.length > 0 && (
            <div className="max-w-2xl mx-auto text-left space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono uppercase text-[#c5a059]">Attempt History (this browser)</div>
                <button
                  onClick={clearHistory}
                  className="min-h-11 text-[11px] text-rose-400 hover:underline cursor-pointer"
                >
                  Clear history
                </button>
              </div>
              <div className="space-y-1">
                {history.slice(0, 5).map((h, i) => (
                  <div key={`${h.date}-${i}`} className="flex items-center justify-between p-2.5 rounded-lg bg-stone-900/60 border border-stone-800 text-xs text-stone-300">
                    <span>{new Date(h.date).toLocaleDateString()} {new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="font-mono">
                      {h.score} / {h.total} · {h.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleRestart}
              className="min-h-11 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs text-stone-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#c5a059]" />
              <span>Retake Simulator Exam</span>
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="min-h-11 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Return to Career Explorer
              </button>
            )}
          </div>
        </div>
      )}

      {/* Enlarged Image Lightbox */}
      {enlargedImage && (
        <ModalShell onClose={() => setEnlargedImage(null)} label="Enlarged reference image"
          className="relative w-full max-w-4xl max-h-[92dvh] rounded-2xl overflow-hidden border border-stone-700 bg-black">
          <button
            onClick={() => setEnlargedImage(null)}
            data-modal-close aria-label="Close enlarged image"
            className="absolute top-2 right-2 z-10 min-h-11 min-w-11 flex items-center justify-center rounded-lg bg-black/80 border border-stone-700 text-stone-200 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <ItemImage
            variant="detail"
            src={enlargedImage}
            alt="Enlarged Reference"
            className="w-full h-full max-h-[92dvh]"
          />
        </ModalShell>
      )}
    </div>
  );
};
