
import React from 'react';

interface CTAProps {
  onGetStartedClick: () => void;
}

const CTA: React.FC<CTAProps> = ({ onGetStartedClick }) => {
  return (
    <section className="py-24 border-t border-white/10 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-600/20 blur-[100px] rounded-full opacity-30 pointer-events-none"></div>

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-6">
                Ready to transform your data?
            </h2>
            <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">
                Join thousands of data-driven teams using NexusAI to make better decisions, faster.
            </p>
            <button
                onClick={onGetStartedClick}
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-medium text-black transition-transform hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
            >
                Get Started for Free
            </button>
        </div>
    </section>
  );
};

export default CTA;
