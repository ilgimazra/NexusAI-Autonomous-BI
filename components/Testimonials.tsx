
import React from 'react';

const Testimonials: React.FC = () => {
  return (
    <section className="py-24 border-t border-white/5 bg-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Trusted by the world’s most innovative companies
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Testimonial 1 - Azra */}
          <TestimonialCard 
            name="Ilgım Azra Gündüz"
            role="Product Lead"
            company="Azra"
            quote="The Vercel-inspired UI is stunning. I uploaded my Excel, and it instantly built a professional dashboard with interactive charts. The AI chat makes complex analysis feel like a simple conversation. Highly recommended!"
          />

          {/* Testimonial 2 - Sude */}
          <TestimonialCard 
            name="Sude Şimşek"
            role="Data Scientist"
            company="Sude"
            quote="Brilliant persona-based insights. It gives me high-level strategic summaries while my team gets the granular technical data. The ‘What-If’ simulations have become essential for our quarterly planning."
          />
        </div>
      </div>
    </section>
  );
};

const TestimonialCard = ({ name, role, company, quote }: { name: string, role: string, company: string, quote: string }) => (
  <div className="group relative p-8 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 hover:-translate-y-1">
    <div className="flex items-center gap-4 mb-6">
      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 flex items-center justify-center text-xs font-bold text-white ring-2 ring-black">
        {name.charAt(0)}
      </div>
      <div>
        <h4 className="text-sm font-semibold text-white">{name}</h4>
        <p className="text-xs text-gray-500">{role} @ {company}</p>
      </div>
    </div>
    <p className="text-gray-300 leading-relaxed text-sm md:text-base">
      “{quote}”
    </p>
  </div>
);

export default Testimonials;
