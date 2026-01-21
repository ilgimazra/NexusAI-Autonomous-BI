
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import Header from './components/Header';
import Footer from './components/Footer';
import AnimatedBackground from './components/AnimatedBackground';
import EntryScreen from './components/GetStarted';
import LoadingScreen from './components/LoadingScreen';
import Dashboard from './components/Dashboard';
import AIAnalyst from './components/AIAnalyst';
import Hero from './components/Hero';
import Features from './components/Features';
import Testimonials from './components/Testimonials';
import CTA from './components/CTA';

type AppState = 'landing' | 'entry' | 'loading' | 'dashboard';

const dashboardSchema = {
  type: Type.OBJECT,
  properties: {
    kpis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          value: { type: Type.STRING },
        },
        required: ["title", "value"],
      },
    },
    charts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          chartType: { type: Type.STRING, enum: ["line", "bar", "doughnut", "area"] },
          config: {
            type: Type.OBJECT,
            properties: {
              groupBy: { type: Type.STRING, description: "The exact column header to group by (x-axis/segments)" },
              metric: { type: Type.STRING, description: "The exact column header to measure (y-axis/values). Use 'count' if just counting records." },
              aggregation: { type: Type.STRING, enum: ["sum", "count", "avg"] },
              color: { type: Type.STRING, enum: ["purple", "blue", "teal", "pink", "orange"] }
            },
            required: ["groupBy", "metric", "aggregation"]
          },
          personaCommentary: {
             type: Type.OBJECT,
             properties: {
                ceo: { type: Type.STRING, description: "CEO perspective: 1 sentence strategic insight specific to this chart." },
                cfo: { type: Type.STRING, description: "CFO perspective: 1 sentence financial insight specific to this chart." },
                analyst: { type: Type.STRING, description: "Analyst perspective: 1 sentence technical pattern insight specific to this chart." }
             },
             required: ["ceo", "cfo", "analyst"]
          }
        },
        required: ["title", "chartType", "config", "personaCommentary"],
      },
    },
    managementSummary: {
      type: Type.STRING,
      description: "A 4-sentence business analysis focusing on strategic implications.",
    },
    personaExecutiveSummary: {
      type: Type.OBJECT,
      properties: {
        ceo: { type: Type.STRING, description: "CEO Executive Summary: High-level vision and strategic direction based on the data." },
        cfo: { type: Type.STRING, description: "CFO Executive Summary: Financial health, efficiency, and risk assessment summary." },
        analyst: { type: Type.STRING, description: "Analyst Executive Summary: Key data trends, anomalies, and technical findings summary." }
      },
      required: ["ceo", "cfo", "analyst"]
    }
  },
  required: ["kpis", "charts", "managementSummary", "personaExecutiveSummary"],
};

// Retry helper for API calls
async function generateWithRetry(operation: () => Promise<any>, retries = 3, baseDelay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await operation();
    } catch (error: any) {
      const isRateLimit = error.status === 429 || error.code === 429 || error.status === 'RESOURCE_EXHAUSTED' || (error.message && error.message.includes('429'));
      const isServerOverload = error.status === 503 || error.code === 503;
      
      if ((isRateLimit || isServerOverload) && i < retries - 1) {
        const delay = baseDelay * Math.pow(2, i);
        console.warn(`API Request failed (Attempt ${i + 1}/${retries}). Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('landing');
  const [rawData, setRawData] = useState<any[] | null>(null);
  const [dashboardData, setDashboardData] = useState<any | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('Loading');
  const [error, setError] = useState<string | null>(null);

  const handleStartAnalysis = (data: any[], fileName: string) => {
    setRawData(data);
    setDashboardData(null);
    setError(null);
    setAppState('loading');
  };

  const navigateHome = () => {
    setRawData(null);
    setDashboardData(null);
    setError(null);
    setAppState('landing');
  };

  const handleGetStarted = () => {
    setAppState('entry');
  };

  useEffect(() => {
    if (appState === 'loading' && rawData) {
      const performAnalysis = async () => {
        try {
          // 1. Initial Loading State
          setLoadingMessage('Loading');
          await new Promise(resolve => setTimeout(resolve, 1000));

          // 2. Sequential Updates
          setLoadingMessage('Parsing dataset structures');
          const dataSample = rawData.slice(0, 20);
          const headers = Object.keys(dataSample[0]).join(', ');
          await new Promise(resolve => setTimeout(resolve, 1500));

          setLoadingMessage('Identifying meaningful patterns');
          await new Promise(resolve => setTimeout(resolve, 1500));

          setLoadingMessage('Generating dashboard visualization');
          const prompt = `
            You are a world-class principal data analyst. Your task is to analyze the provided dataset sample and generate a configuration for a comprehensive business intelligence dashboard.
            
            Headers found: [${headers}]
            Sample Data: ${JSON.stringify(dataSample, null, 2)}

            Instructions:
            1. Analyze the columns to understand the data's dimensions (categories, dates, regions) and metrics (sales, quantity, profit, etc.).
            2. Generate a 'charts' configuration that maximizes the number of meaningful insights. Create as many distinct charts as possible (aim for 6-9 charts) to cover all angles of the data.
            3. Include a mix of:
               - Trends over time (Line/Area charts) using date columns.
               - Comparisons (Bar charts) for categorical columns.
               - Distributions (Doughnut charts) for composition.
               - If multiple metric columns exist (e.g., Sales and Profit), create separate charts for each.
            4. For 'config.metric', use the exact column name to sum/average, or 'count' if it's a frequency count.
            5. Ensure 'kpis' provides 4 high-level summary metrics.
            6. Write a 'managementSummary' that highlights the most critical strategic insight.
            7. For 'personaCommentary', generate 3 distinct short perspectives (CEO, CFO, Analyst) specific to EACH chart's data. 
               - CEO: Strategic growth focus.
               - CFO: Cost/ROI focus.
               - Analyst: Technical pattern/anomaly focus.
            8. For 'personaExecutiveSummary', generate a distinct executive overview paragraph for each persona (CEO, CFO, Analyst) that summarizes the overall dataset.
            
            Output strictly valid JSON matching the schema.
          `;
          
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
          
          // Wrapped with retry logic
          const response = await generateWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json", responseSchema: dashboardSchema }
          }));
          
          const parsedResponse = JSON.parse(response.text);
          setDashboardData(parsedResponse);

          await new Promise(resolve => setTimeout(resolve, 1500));
          setLoadingMessage('Finalizing dashboard components');
          await new Promise(resolve => setTimeout(resolve, 1000));

          setAppState('dashboard');

        } catch (err: any) {
          console.error("Analysis failed:", err);
          let errorMsg = "An error occurred during AI analysis. Please try again with a different dataset.";
          
          // Check specifically for Quota Exceeded to give a better user message
          if (err.status === 429 || err.code === 429 || err.status === 'RESOURCE_EXHAUSTED' || (err.message && err.message.includes('429'))) {
             errorMsg = "The AI service is currently experiencing high traffic (Quota Exceeded). Please wait a moment and try again.";
          }
          
          setError(errorMsg);
          setAppState('entry'); 
        }
      };

      performAnalysis();
    }
  }, [appState, rawData]);


  const renderContent = () => {
    switch (appState) {
      case 'landing':
        return (
          <>
            <Hero onGetStartedClick={handleGetStarted} />
            <Features />
            <Testimonials />
            <CTA onGetStartedClick={handleGetStarted} />
          </>
        );
      case 'loading':
        return <LoadingScreen message={loadingMessage} />;
      case 'dashboard':
        return dashboardData ? <Dashboard dashboardData={dashboardData} rawData={rawData!} /> : <LoadingScreen message="Preparing dashboard" />;
      case 'entry':
        return <EntryScreen onStartAnalysis={handleStartAnalysis} error={error} />;
      default:
        return null;
    }
  };

  return (
    <div className="relative antialiased min-h-screen w-full overflow-x-hidden bg-[#000000] text-white selection:bg-purple-500/30">
      <AnimatedBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header onHomeClick={navigateHome} />
        <main className="flex-grow flex flex-col">
          {renderContent()}
        </main>
        {appState === 'dashboard' && <AIAnalyst rawData={rawData!} />}
        <Footer />
      </div>
    </div>
  );
};

export default App;
