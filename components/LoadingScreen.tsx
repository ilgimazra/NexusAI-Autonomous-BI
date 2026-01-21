
import React from 'react';

interface LoadingScreenProps {
  message: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message }) => {
  return (
    <div className="flex-grow flex flex-col items-center justify-center text-center animate-fade-in">
      <style>{`.animate-fade-in { animation: fade-in 0.5s ease-out forwards; } @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full bg-purple-500 animate-pulse" style={{ animationDuration: '2s' }}></div>
        <div
          className="absolute inset-0 rounded-full"
          style={{ boxShadow: '0 0 50px 15px #8B5CF6, inset 0 0 20px 5px #C4B5FD' }}
        ></div>
      </div>
      <p className="mt-12 text-xl font-medium text-gray-300 tracking-wider transition-all duration-500">{message}</p>
    </div>
  );
};

export default LoadingScreen;
