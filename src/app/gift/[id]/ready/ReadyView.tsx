'use client';

import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export default function ReadyView({ productUrl }: { productUrl: string }) {
  useEffect(() => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  }, []);

  return (
    <main className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full space-y-6">
        <div className="text-6xl animate-bounce">🎁</div>
        <h1 className="text-3xl font-bold text-green-800">Ready to Ship!</h1>
        <p className="text-gray-600">
            All funds have been collected. You can now purchase the gift.
        </p>
        
        <a 
            href={productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-green-700 transition-all hover:scale-105"
        >
            Buy on Amazon
        </a>
      </div>
    </main>
  );
}
