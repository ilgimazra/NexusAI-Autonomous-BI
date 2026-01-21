
import React from 'react';

const Features: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
             An entirely new era of BI
          </h2>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl">
            Built for speed and scale. NexusAI handles the complexity so you can focus on the strategy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FeatureCard 
            title="Autonomous Business Intelligence"
            desc="Transform raw datasets into interactive, structured dashboards in seconds. NexusAI handles the complex tasks of data cleaning and visualization, allowing you to move directly from data upload to strategic action without technical friction."
            gradient="from-blue-500/20 to-cyan-500/20"
            icon={<DashboardIcon />}
          />
          <FeatureCard 
            title="Multi-Persona Strategic Insights"
            desc="View your data through the lens of leadership. Switch between CEO, CFO, and Data Analyst perspectives to receive tailored interpretations. Our AI ensures every stakeholder receives the specific financial, strategic, or technical insights necessary for high-level decision-making."
            gradient="from-purple-500/20 to-pink-500/20"
            icon={<UsersIcon />}
          />
          <FeatureCard 
            title="Predictive Simulations & Forecasting"
            desc="Bridge the gap between current performance and future results. Run advanced 'What-If' scenarios and AI-powered forecasting to anticipate market shifts and simulate the impact of strategic changes before they are implemented."
            gradient="from-amber-500/20 to-orange-500/20"
            icon={<BrainIcon />}
          />
          <FeatureCard 
            title="Nexus AI Agent & Voice Analytics"
            desc="Communicate with your data through a truly conversational interface. Use the Nexus AI Agent to ask complex questions via text or voice. Gain instant summaries and deep-dive analytics through interactive, hands-free engagement with your dashboard."
            gradient="from-emerald-500/20 to-teal-500/20"
            icon={<ChatIcon />}
          />
        </div>
      </div>
    </section>
  );
};

const FeatureCard = ({ title, desc, gradient, icon }: { title: string, desc: string, gradient: string, icon: React.ReactNode }) => (
  <div className="group relative rounded-xl border border-white/10 bg-black/40 p-8 hover:border-white/20 transition-colors duration-300 overflow-hidden">
    {/* Hover Gradient */}
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
    
    <div className="relative z-10 flex flex-col h-full">
      <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-white/5 border border-white/10 group-hover:scale-110 transition-transform duration-300 text-white">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{desc}</p>
    </div>

    {/* Grid Pattern overlay on hover */}
    <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none" 
         style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '20px 20px' }}>
    </div>
  </div>
);

const ChatIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
);
const DashboardIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
);
const BrainIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
);
const UsersIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
);

export default Features;
