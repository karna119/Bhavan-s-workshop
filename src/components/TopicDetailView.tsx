import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CURRICULUM_TOPICS } from '../data/curriculum';
import type { TopicItem, TopicNoteRecord } from '../types/lms';
import { TopicInteractiveLab } from './TopicInteractiveLab';

interface TopicDetailViewProps {
  topic: TopicItem;
  outcomeOverride?: string;
  isCompleted: boolean;
  noteRecord: TopicNoteRecord | undefined;
  onBackToDashboard: () => void;
  onSelectTopic: (topicId: number) => void;
  onToggleComplete: (topicId: number) => void;
  onSaveNoteAndQuiz: (topicId: number, noteText: string, quizPassed: boolean) => void;
  onOpenCapstoneStudio: () => void;
}

export function TopicDetailView({
  topic,
  outcomeOverride,
  isCompleted,
  noteRecord,
  onBackToDashboard,
  onSelectTopic,
  onToggleComplete,
  onSaveNoteAndQuiz,
  onOpenCapstoneStudio,
}: TopicDetailViewProps) {
  const [noteText, setNoteText] = useState(noteRecord?.noteText ?? '');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  useEffect(() => {
    setNoteText(noteRecord?.noteText ?? '');
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setNoteSavedFeedback(false);
  }, [topic.id, noteRecord?.noteText]);

  const prevTopic = CURRICULUM_TOPICS.find((t) => t.id === topic.id - 1);
  const nextTopic = CURRICULUM_TOPICS.find((t) => t.id === topic.id + 1);

  const allAnswered = topic.quiz.every((q) => typeof selectedAnswers[q.id] === 'number');
  const correctCount = topic.quiz.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex,
  ).length;
  const passedNow = quizSubmitted && correctCount === topic.quiz.length;

  const handleCheckQuiz = () => {
    setQuizSubmitted(true);
    if (correctCount === topic.quiz.length) {
      onSaveNoteAndQuiz(topic.id, noteText, true);
    }
  };

  const handleSaveNotes = () => {
    onSaveNoteAndQuiz(topic.id, noteText, Boolean(noteRecord?.quizPassed || passedNow));
    setNoteSavedFeedback(true);
    setTimeout(() => setNoteSavedFeedback(false), 1800);
  };

  const displayedOutcome = outcomeOverride?.trim() || topic.learningOutcome;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleComplete(topic.id)}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors max-w-full ${
            isCompleted
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
              : 'bg-[#F97316] text-white border-[#F97316] hover:bg-[#EA580C]'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Completed — Click to Undo</span>
            </>
          ) : (
            <>
              <Circle className="w-4 h-4 shrink-0" />
              <span className="truncate">Mark Topic Complete</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Topic Overview Card */}
          <section className="bg-[#0F1523] border border-slate-800 rounded-2xl p-6 sm:p-8">
            <p className="text-xs font-semibold text-orange-400">
              Day {topic.day} · Module 0{topic.moduleIndex}: {topic.moduleName} · Topic{' '}
              {String(topic.id).padStart(2, '0')} of 17
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
              {topic.topic}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              {displayedOutcome}
            </p>

            <div className="mt-6 pt-5 border-t border-slate-800">
              <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Subtopics Covered
              </h2>
              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {topic.subtopics.map((sub, idx) => (
                  <li
                    key={sub}
                    className="flex items-start gap-2.5 text-sm text-slate-200 bg-[#0A0F1C] border border-slate-800 rounded-xl px-3.5 py-2.5"
                  >
                    <span className="font-mono text-xs text-orange-400 mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{sub}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Interactive Lab */}
          <TopicInteractiveLab
            topic={topic}
            onOpenCapstoneStudio={onOpenCapstoneStudio}
          />

          {/* Quick Knowledge Check */}
          <section className="bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Knowledge Check
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Answer both questions to record quiz mastery for Topic{' '}
                  {String(topic.id).padStart(2, '0')}
                </p>
              </div>
              {noteRecord?.quizPassed && (
                <span className="text-xs font-semibold text-emerald-400">
                  Quiz Passed
                </span>
              )}
            </div>

            <div className="space-y-5">
              {topic.quiz.map((q, qIdx) => (
                <fieldset key={q.id} className="space-y-2.5">
                  <legend className="text-sm font-semibold text-slate-100">
                    {qIdx + 1}. {q.question}
                  </legend>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const chosen = selectedAnswers[q.id] === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      let optionStyle =
                        'border-slate-800 bg-[#0A0F1C] text-slate-200 hover:border-slate-700';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          optionStyle =
                            'border-emerald-500/50 bg-emerald-950/50 text-emerald-200';
                        } else if (chosen && !isCorrect) {
                          optionStyle = 'border-red-500/50 bg-red-950/50 text-red-200';
                        }
                      } else if (chosen) {
                        optionStyle = 'border-[#F97316] bg-orange-950/40 text-white';
                      }

                      return (
                        <label
                          key={opt}
                          className={`flex items-start gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={chosen}
                            onChange={() => {
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                              setQuizSubmitted(false);
                            }}
                            className="mt-1 accent-[#F97316]"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-slate-300 bg-[#0A0F1C] border border-slate-800 rounded-xl px-3.5 py-2.5">
                      {q.explanation}
                    </p>
                  )}
                </fieldset>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleCheckQuiz}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Check Answers
              </button>

              {quizSubmitted && (
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    passedNow ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  Score: {correctCount}/{topic.quiz.length}{' '}
                  {passedNow ? '— Mastery Saved' : '— Review explanation and try again'}
                </span>
              )}
            </div>
          </section>
        </div>

        {/* Right Rail: Notes & Topic Stepper */}
        <aside className="xl:col-span-4 space-y-6">
          <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="topic-notes-textarea"
                className="font-display text-sm font-bold text-white"
              >
                Personal Workshop Notes
              </label>
              {noteSavedFeedback && (
                <span className="text-xs font-medium text-emerald-400">Saved</span>
              )}
            </div>
            <textarea
              id="topic-notes-textarea"
              rows={7}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write key takeaways, prompt templates, or n8n node notes for this topic..."
              className="w-full p-3 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#F97316]"
            />
            <button
              type="button"
              onClick={handleSaveNotes}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-200 bg-[#161F33] hover:bg-[#1E2942] border border-slate-700/80 rounded-xl transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Notes</span>
            </button>
          </div>

          <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Topic Sequence</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!prevTopic}
                onClick={() => prevTopic && onSelectTopic(prevTopic.id)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#0A0F1C] border border-slate-800 rounded-xl hover:bg-[#161F33] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={!nextTopic}
                onClick={() => nextTopic && onSelectTopic(nextTopic.id)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <span>Next Topic</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
