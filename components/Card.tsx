import React from 'react';
import type { CardData } from '../types';

interface CardProps {
  card: CardData;
  onClick: (id: number) => void;
  isDisabled: boolean;
  isMismatched: boolean;
}

const Card: React.FC<CardProps> = ({ card, onClick, isDisabled, isMismatched }) => {
  const { id, item, isFlipped, isMatched } = card;

  const handleClick = () => {
    if (!isFlipped && !isMatched && !isDisabled) {
      onClick(id);
    }
  };

  const cardBaseClasses = 'relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-lg shadow-lg cursor-pointer transition-transform duration-500 ease-in-out [transform-style:preserve-3d]';
  const cardFlippedClasses = isFlipped || isMatched ? '[transform:rotateY(180deg)]' : '';
  const cardMatchedClasses = isMatched ? 'opacity-50 cursor-default' : '';
  const cardInteractiveClasses = !isFlipped && !isMatched ? 'hover:scale-105 active:scale-110' : '';

  const faceClasses = 'absolute w-full h-full flex items-center justify-center rounded-lg [backface-visibility:hidden] shadow-indigo-500/50 shadow-inner';
  const frontFaceClasses = 'bg-indigo-500 text-4xl sm:text-5xl [transform:rotateY(180deg)]';
  const backFaceClasses = 'bg-gray-700 hover:bg-gray-600 border-2 border-indigo-400 text-5xl sm:text-6xl text-indigo-300 transition-colors';
  
  const perspectiveContainerClasses = `[perspective:1000px] ${isMismatched ? 'shake' : ''}`;

  return (
    <div className={perspectiveContainerClasses} onClick={handleClick}>
      <div className={`${cardBaseClasses} ${cardFlippedClasses} ${cardMatchedClasses} ${cardInteractiveClasses}`}>
        {/* Back of the card */}
        <div className={`${faceClasses} ${backFaceClasses}`}>
          ♫
        </div>
        {/* Front of the card */}
        <div className={`${faceClasses} ${frontFaceClasses}`}>
          {item}
        </div>
      </div>
    </div>
  );
};

export default Card;