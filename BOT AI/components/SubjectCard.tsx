
import React from 'react';
import { Subject } from '../types';

interface SubjectCardProps {
  subject: Subject;
  icon: React.ReactNode;
  color: string;
  selected: boolean;
  onClick: () => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ subject, icon, color, selected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-300 border-2 ${
        selected 
          ? `bg-white border-indigo-600 shadow-lg scale-105` 
          : `bg-gray-50 border-transparent hover:bg-white hover:border-indigo-200`
      }`}
    >
      <div className={`p-3 rounded-full mb-2 ${color} text-white`}>
        {icon}
      </div>
      <span className="text-xs font-semibold text-gray-700">{subject}</span>
    </button>
  );
};

export default SubjectCard;
