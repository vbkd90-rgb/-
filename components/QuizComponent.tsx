import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface QuizComponentProps {
  questions: QuizQuestion[];
  onComplete: (results: { score: number; mistakes: QuizQuestion[] }) => void;
  isSimulatedExam?: boolean;
}

export const QuizComponent: React.FC<QuizComponentProps> = ({ questions, onComplete, isSimulatedExam = false }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
  const [showExplanation, setShowExplanation] = useState(false);

  // If it's a simulated exam, we don't show answers immediately
  // If it's a light quiz (preview), we might want immediate feedback (optional, but let's stick to finish -> review for now)
  
  const handleOptionSelect = (optIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = optIdx;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    let score = 0;
    const mistakes: QuizQuestion[] = [];
    questions.forEach((q, idx) => {
      const isCorrect = answers[idx] === q.correctAnswerIndex;
      if (isCorrect) score++;
      else {
        mistakes.push({ ...q, userAnswerIndex: answers[idx] });
      }
    });
    onComplete({ score, mistakes });
  };

  const currentQ = questions[currentIdx];
  const isAnswered = answers[currentIdx] !== -1;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">
          {isSimulatedExam ? '正式测验' : '随堂小测'}
        </h3>
        <span className="text-slate-500 font-medium text-sm">
          Question {currentIdx + 1} / {questions.length}
        </span>
      </div>

      <div className="mb-6">
        <p className="text-lg text-slate-700 font-medium mb-4">{currentQ.question}</p>
        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleOptionSelect(idx)}
              className={`w-full text-left p-4 rounded-lg border transition-all ${
                answers[currentIdx] === idx
                  ? 'border-secondary bg-indigo-50 text-secondary font-medium ring-1 ring-secondary'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="inline-block w-6 font-bold text-slate-400 mr-2">
                {String.fromCharCode(65 + idx)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center mt-8">
        <button
            onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
            disabled={currentIdx === 0}
            className="px-4 py-2 text-slate-500 hover:text-slate-800 disabled:opacity-30"
        >
            上一题
        </button>
        <button
          onClick={handleNext}
          disabled={!isAnswered}
          className={`px-8 py-3 rounded-lg font-bold text-white transition-colors ${
            !isAnswered
              ? 'bg-slate-300 cursor-not-allowed'
              : 'bg-primary hover:bg-sky-600 shadow-md shadow-sky-200'
          }`}
        >
          {currentIdx === questions.length - 1 ? '提交试卷' : '下一题'}
        </button>
      </div>
    </div>
  );
};
