
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Card from './components/Card';
import type { CardData, Difficulty } from './types';

const musicalItems = ['〰️', '🔊', '🎚️', '🎛️', '🎶', '🎙️', '📻', '🎧', '▶️', '🔁', '🎤', '🎷', '🎸', '🎹', '🎺', '🎻', '🥁', '🎼', '🎵', '♭', '♯', '💿'];

const difficultySettings = {
  easy: { pairs: 4, gridCols: 'grid-cols-4' },
  medium: { pairs: 8, gridCols: 'grid-cols-4' },
  hard: { pairs: 12, gridCols: 'grid-cols-6' },
};

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const Confetti: React.FC = () => {
  const colors = ['#a855f7', '#8b5cf6', '#6366f1', '#ec4899', '#f472b6'];
  const confettiCount = 100; // Increased for a more celebratory feel
  const animations = ['fall-1', 'fall-2', 'fall-3'];

  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-50">
      {Array.from({ length: confettiCount }).map((_, i) => {
        const animationName = animations[Math.floor(Math.random() * animations.length)];
        const style: React.CSSProperties = {
          left: `${Math.random() * 100}%`,
          width: `${8 + Math.random() * 8}px`, // Varied width
          height: `${15 + Math.random() * 10}px`, // Varied height
          backgroundColor: colors[Math.floor(Math.random() * colors.length)],
          animation: `${animationName} linear infinite`,
          animationDelay: `${Math.random() * 5}s`,
          animationDuration: `${4 + Math.random() * 3}s` // Varied duration
        };
        return <div key={i} className="confetti" style={style}></div>;
      })}
    </div>
  );
};


const App: React.FC = () => {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [mismatchedIndices, setMismatchedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [isGameWon, setIsGameWon] = useState(false);
  const [pairsFound, setPairsFound] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [time, setTime] = useState(0);
  const timerRef = useRef<number | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const flipSoundRef = useRef<HTMLAudioElement | null>(null);
  const matchSoundRef = useRef<HTMLAudioElement | null>(null);
  const mismatchSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio instances client-side
    const audio = new Audio('https://cdn.pixabay.com/audio/2022/02/12/audio_55078819d5.mp3');
    audio.loop = true;
    audio.volume = 0.2;
    audioRef.current = audio;
    
    const flipSound = new Audio('https://cdn.pixabay.com/audio/2022/03/13/audio_22899b8939.mp3'); // Subtle click sound
    flipSound.volume = 0.5;
    flipSoundRef.current = flipSound;

    const matchSound = new Audio('https://cdn.pixabay.com/audio/2022/03/24/audio_7320140237.mp3');
    matchSound.volume = 0.4;
    matchSoundRef.current = matchSound;

    const mismatchSound = new Audio('https://cdn.pixabay.com/audio/2021/08/04/audio_c6f272a2dd.mp3');
    mismatchSound.volume = 0.4;
    mismatchSoundRef.current = mismatchSound;


    return () => {
      // Cleanup on unmount
      audio.pause();
    };
  }, []);
  
  const playSound = (audioEl: HTMLAudioElement | null) => {
    if (audioEl) {
      audioEl.currentTime = 0;
      audioEl.play().catch(e => console.error("Error playing sound:", e));
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Audio started playing successfully
            setIsMusicPlaying(true);
          })
          .catch(error => {
            console.error("A reprodução de áudio falhou:", error);
            // Audio failed to play, keep state as not playing
            setIsMusicPlaying(false);
          });
      }
    } else {
      audioRef.current.pause();
      setIsMusicPlaying(false);
    }
  };

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleStartGame = useCallback((level: Difficulty) => {
    setDifficulty(level);
    const { pairs } = difficultySettings[level];

    const selectedItems = shuffleArray(musicalItems).slice(0, pairs);
    const gameItems = shuffleArray([...selectedItems, ...selectedItems]);
    const newCards: CardData[] = gameItems.map((item, index) => ({
      id: index,
      item,
      isFlipped: false,
      isMatched: false,
    }));

    setCards(newCards);
    setFlippedIndices([]);
    setMismatchedIndices([]);
    setMoves(0);
    setIsChecking(false);
    setIsGameWon(false);
    setPairsFound(0);
    setGameStarted(true);

    setTime(0);
    clearTimer();
    timerRef.current = window.setInterval(() => {
      setTime(prevTime => prevTime + 1);
    }, 1000);

  }, [clearTimer]);

  const handleReturnToMenu = () => {
    setGameStarted(false);
    clearTimer();
  };

  useEffect(() => {
    if (flippedIndices.length === 2) {
      setIsChecking(true);
      const [firstIndex, secondIndex] = flippedIndices;
      const firstCard = cards[firstIndex];
      const secondCard = cards[secondIndex];
      
      setMoves(prev => prev + 1);

      if (firstCard.item === secondCard.item) {
        // Match found
        playSound(matchSoundRef.current);
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map(card =>
              card.item === firstCard.item ? { ...card, isMatched: true } : card
            )
          );
          setFlippedIndices([]);
          setIsChecking(false);
          setPairsFound(prev => prev + 1);
        }, 800);
      } else {
        // No match
        playSound(mismatchSoundRef.current);
        setMismatchedIndices([firstIndex, secondIndex]);
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map((card, index) =>
              index === firstIndex || index === secondIndex
                ? { ...card, isFlipped: false }
                : card
            )
          );
          setFlippedIndices([]);
          setIsChecking(false);
          setMismatchedIndices([]);
        }, 1200);
      }
    }
  }, [flippedIndices, cards]);

  useEffect(() => {
    if (gameStarted && cards.length > 0 && pairsFound === difficultySettings[difficulty].pairs) {
        setTimeout(() => {
            setIsGameWon(true);
            clearTimer();
        }, 500);
    }
  }, [pairsFound, cards.length, gameStarted, difficulty, clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);


  const handleCardClick = (id: number) => {
    if (isChecking || flippedIndices.length >= 2) return;

    const cardIndex = cards.findIndex(c => c.id === id);
    if (cardIndex === -1 || cards[cardIndex].isFlipped || cards[cardIndex].isMatched) {
      return;
    }
    
    playSound(flipSoundRef.current);

    setCards(prevCards =>
      prevCards.map(card =>
        card.id === id ? { ...card, isFlipped: true } : card
      )
    );
    setFlippedIndices(prev => [...prev, cardIndex]);
  };
  
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const musicButton = (
    <button
        onClick={toggleMusic}
        className="absolute top-4 right-4 text-2xl bg-gray-800/50 p-2 rounded-full hover:bg-gray-700/70 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 z-50"
        aria-label={isMusicPlaying ? 'Desligar música' : 'Ligar música'}
    >
        {isMusicPlaying ? '🔊' : '🔇'}
    </button>
  );

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-gray-900 to-black relative">
        {musicButton}
        <div className="text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 mb-4">
            Jogo da Memória Musical
          </h1>
          <p className="text-gray-400 text-lg mb-10">Escolha um nível para começar</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => handleStartGame('easy')}
              className="px-10 py-4 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75 transition-all duration-300 text-xl"
            >
              Fácil (4 pares)
            </button>
            <button
              onClick={() => handleStartGame('medium')}
              className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-all duration-300 text-xl"
            >
              Médio (8 pares)
            </button>
            <button
              onClick={() => handleStartGame('hard')}
              className="px-10 py-4 bg-red-600 text-white font-bold rounded-lg shadow-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75 transition-all duration-300 text-xl"
            >
              Difícil (12 pares)
            </button>
          </div>
        </div>
        <p className="absolute bottom-4 text-gray-500 text-sm">Desenvolvido por Helicleiton</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-gray-900 to-black relative">
      {musicButton}
      {isGameWon && <Confetti />}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
        <header className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
            Jogo da Memória Musical
          </h1>
          <p className="text-gray-400 mt-2">Encontre todos os pares!</p>
        </header>

        <div className="bg-gray-800/50 backdrop-blur-sm p-4 rounded-lg shadow-lg mb-6 w-full max-w-lg flex justify-around text-center">
            <div>
                <span className="text-indigo-300 font-semibold block text-sm">Movimentos</span>
                <span className="text-2xl font-bold">{moves}</span>
            </div>
            <div>
                <span className="text-indigo-300 font-semibold block text-sm">Tempo</span>
                <span className="text-2xl font-bold">{formatTime(time)}</span>
            </div>
            <div>
                <span className="text-indigo-300 font-semibold block text-sm">Pares Encontrados</span>
                <span className="text-2xl font-bold">{pairsFound} / {difficultySettings[difficulty].pairs}</span>
            </div>
        </div>

        <main className={`grid ${difficultySettings[difficulty].gridCols} gap-3 sm:gap-4 p-4 bg-gray-900/50 rounded-xl shadow-2xl`}>
          {cards.map((card, index) => (
            <Card
              key={card.id}
              card={card}
              onClick={handleCardClick}
              isDisabled={isChecking}
              isMismatched={mismatchedIndices.includes(index)}
            />
          ))}
        </main>
        
        <div className="flex gap-4 mt-8">
          <button 
              onClick={() => handleStartGame(difficulty)}
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-all duration-300"
          >
              Reiniciar
          </button>
          <button 
              onClick={handleReturnToMenu}
              className="px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition-all duration-300"
          >
              Mudar Nível
          </button>
        </div>
      </div>

      {isGameWon && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-40">
            <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 text-center border border-indigo-500 max-w-sm">
                <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 mb-4 glow-text">Parabéns!</h2>
                <p className="text-gray-300 text-lg mb-4">Você completou o nível {difficulty === 'easy' ? 'Fácil' : difficulty === 'medium' ? 'Médio' : 'Difícil'}!</p>
                <div className="flex justify-around items-center mb-6">
                    <div>
                        <span className="text-indigo-300 font-semibold block text-sm">Tempo</span>
                        <span className="text-white text-3xl font-bold">{formatTime(time)}</span>
                    </div>
                    <div>
                        <span className="text-indigo-300 font-semibold block text-sm">Movimentos</span>
                        <span className="text-white text-3xl font-bold">{moves}</span>
                    </div>
                </div>
                <button
                    onClick={() => handleStartGame(difficulty)}
                    className="px-10 py-4 bg-purple-600 text-white font-bold rounded-lg shadow-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-opacity-75 transition-all duration-300 text-xl glow-button"
                >
                    Jogar Novamente
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;
