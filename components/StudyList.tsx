import React from 'react';
import { StudyPoint } from '../types';

interface StudyListProps {
  points: StudyPoint[];
  onToggle: (id: string) => void;
  title: string;
}

export const StudyList: React.FC<StudyListProps> = ({ points, onToggle, title }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
      {points.map((point) => (
        <div 
          key={point.id} 
          className={`p-5 rounded-xl border transition-all duration-300 ${
            point.completed 
              ? 'bg-emerald-50 border-emerald-200 opacity-80' 
              : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
          }`}
        >
          <div className="flex items-start gap-4">
            <button
              onClick={() => onToggle(point.id)}
              className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                point.completed
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'border-slate-300 text-transparent hover:border-primary'
              }`}
            >
              ✓
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className={`text-lg font-bold ${point.completed ? 'text-emerald-800 line-through' : 'text-slate-800'}`}>
                    {point.title}
                </h4>
                {point.importance === 'high' && (
                    <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">重点</span>
                )}
                 {point.tags.map(tag => (
                    <span key={tag} className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">#{tag}</span>
                 ))}
              </div>
              <p className={`text-slate-600 leading-relaxed ${point.completed ? 'line-through opacity-60' : ''}`}>
                {point.content}
              </p>
            </div>
          </div>
        </div>
      ))}
      
      {points.length === 0 && (
        <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
            暂无内容，请点击"智能生成"
        </div>
      )}
    </div>
  );
};
