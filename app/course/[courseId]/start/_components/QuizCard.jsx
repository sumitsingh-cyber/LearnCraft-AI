"use client";

import React, { useEffect, useState } from "react";
import { BrainCircuit, CheckCircle2, History, Loader2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "../../../../../components/button";
import { useToast } from "../../../../../components/Toast";

export default function QuizCard({ chapter, courseId, chapterIndex = 0 }) {
  const { toast } = useToast();
  const [quiz, setQuiz] = useState([]);
  const [step, setStep] = useState(0);
  const [difficulty, setDifficulty] = useState("Beginner");
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [answersLog, setAnswersLog] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [history, setHistory] = useState([]);

  const topic =
    chapter?.chapterName || chapter?.ChapterName || chapter?.chapterTitle || "Lesson Quiz";

  const loadHistory = React.useCallback(async () => {
    if (!courseId) return;
    try {
      const res = await fetch(`/api/quiz/attempts?courseId=${encodeURIComponent(courseId)}`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data.attempts || []);
      }
    } catch {
      // ignore
    }
  }, [courseId]);

  useEffect(() => {
    setQuiz([]);
    setStep(0);
    setSelectedOption(null);
    setScore(0);
    setAnswersLog([]);
    setShowResult(false);
    loadHistory();
  }, [chapterIndex, loadHistory]);

  const generateQuiz = async () => {
    setLoading(true);
    setStep(0);
    setScore(0);
    setSelectedOption(null);
    setAnswersLog([]);
    setShowResult(false);

    try {
      const resp = await fetch("/api/course/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          difficulty,
          number: questionCount,
          courseId,
          chapterIndex,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to generate quiz");
      setQuiz(Array.isArray(data) ? data : []);
    } catch (e) {
      toast({ title: "Quiz generation failed", description: e.message, variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const checkAnswer = (option) => {
    if (selectedOption || showResult) return;

    setSelectedOption(option);
    const current = quiz[step];
    const isCorrect = option === current?.answer;
    if (isCorrect) setScore((s) => s + 1);

    setAnswersLog((prev) => [
      ...prev,
      {
        question: current?.question,
        selected: option,
        correct: current?.answer,
        isCorrect,
        subtopic: current?.subtopic || topic,
      },
    ]);
  };

  const finishQuiz = async (finalScore, finalLog) => {
    setShowResult(true);
    const weakTopics = Array.from(
      new Set(finalLog.filter((a) => !a.isCorrect).map((a) => a.subtopic).filter(Boolean))
    );

    try {
      await fetch("/api/quiz/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          chapterIndex,
          topic,
          difficulty,
          score: finalScore,
          totalQuestions: quiz.length,
          weakTopics,
          answers: finalLog,
        }),
      });
      loadHistory();
    } catch {
      // ignore
    }
  };

  const nextQuestion = () => {
    if (step < quiz.length - 1) {
      setStep((s) => s + 1);
      setSelectedOption(null);
    } else {
      finishQuiz(score, answersLog);
    }
  };

  const currentQ = quiz[step];
  const weakInCurrent = Array.from(
    new Set(answersLog.filter((a) => !a.isCorrect).map((a) => a.subtopic))
  );

  return (
    <div className="glass p-6 rounded-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Adaptive Quiz Engine</h3>
            <p className="text-xs text-muted-foreground">
              Test your mastery of {topic}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Quiz difficulty"
            className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs font-medium"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            aria-label="Number of questions"
            className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs font-medium"
          >
            <option value={3}>3 Qs</option>
            <option value={5}>5 Qs</option>
            <option value={8}>8 Qs</option>
          </select>
        </div>
      </div>

      {quiz.length === 0 && !loading && (
        <div className="text-center py-6 space-y-4">
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Generate a {difficulty.toLowerCase()} quiz grounded in this lesson with instant explanations and weak-topic tracking.
          </p>
          <Button
            onClick={generateQuiz}
            className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
          >
            Start Adaptive Quiz
          </Button>
        </div>
      )}

      {loading && (
        <div className="py-10 flex flex-col items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
          <span>Generating {difficulty.toLowerCase()} questions...</span>
        </div>
      )}

      {quiz.length > 0 && !showResult && currentQ && (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-semibold">
              Question {step + 1} of {quiz.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground">
              {currentQ.subtopic || difficulty}
            </span>
          </div>

          <h4 className="font-bold text-base sm:text-lg leading-snug">{currentQ.question}</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options?.map((option, index) => {
              const isChosen = selectedOption === option;
              const isCorrect = option === currentQ.answer;
              return (
                <button
                  key={index}
                  type="button"
                  disabled={Boolean(selectedOption)}
                  onClick={() => checkAnswer(option)}
                  className={`p-3.5 rounded-xl border text-left text-sm transition-all flex items-start justify-between gap-2 ${
                    selectedOption
                      ? isCorrect
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-300"
                        : isChosen
                        ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                        : "border-border opacity-60"
                      : "border-border hover:bg-accent hover:border-indigo-500/40"
                  }`}
                >
                  <span>{option}</span>
                  {selectedOption && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  {selectedOption && isChosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div className="space-y-4">
              {currentQ.explanation && (
                <div className="p-3.5 rounded-xl bg-muted/60 border border-border text-xs sm:text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground mr-1">Explanation:</span>
                  {currentQ.explanation}
                </div>
              )}
              <div className="flex justify-end">
                <Button onClick={nextQuestion}>
                  {step < quiz.length - 1 ? "Next Question →" : "Finish & Save Score"}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {showResult && (
        <div className="text-center py-4 space-y-4">
          <h4 className="text-2xl font-extrabold">Quiz Completed!</h4>
          <p className="text-lg">
            Score:{" "}
            <span className="font-bold text-indigo-500">
              {score} / {quiz.length}
            </span>{" "}
            ({Math.round((score / Math.max(1, quiz.length)) * 100)}%)
          </p>

          {weakInCurrent.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-left max-w-md mx-auto">
              <p className="font-semibold text-amber-500 mb-1">Recommended Review Topics:</p>
              <p className="text-muted-foreground">{weakInCurrent.join(", ")}</p>
            </div>
          )}

          <Button onClick={generateQuiz} variant="outline">
            <RotateCcw className="w-4 h-4 mr-1.5" />
            Try New Quiz
          </Button>
        </div>
      )}

      {history.length > 0 && (
        <div className="pt-4 border-t border-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
            <History className="w-3.5 h-3.5" />
            Recent Quiz Attempts
          </h4>
          <div className="space-y-2">
            {history.slice(0, 3).map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-muted/40 border border-border"
              >
                <span className="font-medium truncate pr-2">
                  {att.topic} ({att.difficulty})
                </span>
                <span className="font-bold text-indigo-500 shrink-0">
                  {att.score}/{att.totalQuestions}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
