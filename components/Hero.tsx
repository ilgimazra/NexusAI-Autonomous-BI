
import React from 'react';

interface HeroProps {
  onGetStartedClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onGetStartedClick }) => {
  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Hook / Badge */}
        <div className="inline-flex items-center rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-sm font-medium text-purple-300 mb-8 backdrop-blur-sm animate-fade-in-up">
          <span className="flex h-2 w-2 rounded-full bg-purple-400 mr-2 animate-pulse"></span>
          NexusAI 2.0 is now live
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white mb-8 animate-fade-in-up delay-100">
          <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            Autonomous
          </span>
          <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
             Business Intelligence
          </span>
        </h1>

        {/* Value Proposition */}
        <p className="mt-6 text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed animate-fade-in-up delay-200">
          Transform raw data into critical decisions in seconds. The fastest model runtimes, predictive simulations, and conversational analytics—all without writing a single line of code.
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6 animate-fade-in-up delay-300">
          <button
            onClick={onGetStartedClick}
            className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md bg-white px-8 font-medium text-black transition-all duration-300 hover:bg-gray-200 hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-black"
          >
            <span className="mr-2">Start Analyzing</span>
            <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-purple-400 to-blue-500 opacity-0 transition-opacity duration-500 group-hover:opacity-10" />
          </button>
        </div>
      </div>

      {/* Background Gradients/Beams */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-[1000px] h-[500px] bg-purple-600/20 blur-[120px] rounded-full mix-blend-screen opacity-50 pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 -z-10 w-[800px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full mix-blend-screen opacity-30 pointer-events-none"></div>
    </section>
  );
};

export default Hero;
