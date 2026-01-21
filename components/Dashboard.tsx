
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler, BarElement, Title } from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { GoogleGenAI, Type } from "@google/genai";


ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler, BarElement, Title);

interface DashboardProps {
  dashboardData: any;
  rawData: any[];
}

const chartOptionsBase = {
  maintainAspectRatio: false,
  devicePixelRatio: 2, // Ensure charts render at high density
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#94a3b8',
        font: { size: 12 },
        padding: 20,
      },
    },
    tooltip: {
      backgroundColor: '#1e293b',
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
      padding: 10,
      cornerRadius: 4,
      boxPadding: 4,
    },
  },
  scales: {
    x: {
      ticks: { color: '#94a3b8', font: { size: 12 } },
      grid: { display: false },
      border: { color: '#334155' },
    },
    y: {
      ticks: { color: '#94a3b8', font: { size: 12 } },
      grid: { color: '#1e293b' },
      border: { color: '#334155' },
    },
  },
};

const getColor = (colorName: string, opacity: number = 1) => {
    const colors: Record<string, string> = {
        purple: `rgba(139, 92, 246, ${opacity})`,
        blue: `rgba(59, 130, 246, ${opacity})`,
        teal: `rgba(20, 184, 166, ${opacity})`,
        pink: `rgba(236, 72, 153, ${opacity})`,
        orange: `rgba(249, 115, 22, ${opacity})`,
    };
    return colors[colorName] || colors.purple;
};

// Retry Helper
async function generateWithRetry(operation: () => Promise<any>, retries = 3, baseDelay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await operation();
        } catch (error: any) {
            const isRateLimit = error.status === 429 || error.code === 429 || error.status === 'RESOURCE_EXHAUSTED' || (error.message && error.message.includes('429'));
            if (isRateLimit && i < retries - 1) {
                await new Promise(resolve => setTimeout(resolve, baseDelay * Math.pow(2, i)));
                continue;
            }
            throw error;
        }
    }
}

// Icons for features
const TrendIcon = () => (<svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>);
const BeakerIcon = () => (<svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>);
const ShareIcon = () => (<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>);
const EmailIcon = () => (<svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>);
const WhatsAppIcon = () => (<svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>);
const UndoIcon = () => (<svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>);

// Persona Icons
const CEOIcon = ({ small }: { small?: boolean }) => (<svg className={`${small ? 'w-5 h-5' : 'w-8 h-8'} text-purple-400 ${small ? 'mb-0 mr-2' : 'mb-4'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>);
const CFOIcon = ({ small }: { small?: boolean }) => (<svg className={`${small ? 'w-5 h-5' : 'w-8 h-8'} text-emerald-400 ${small ? 'mb-0 mr-2' : 'mb-4'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const AnalystIcon = ({ small }: { small?: boolean }) => (<svg className={`${small ? 'w-5 h-5' : 'w-8 h-8'} text-blue-400 ${small ? 'mb-0 mr-2' : 'mb-4'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>);

const Dashboard: React.FC<DashboardProps> = ({ dashboardData, rawData }) => {
  const [filteredData, setFilteredData] = useState(rawData);
  const [filters, setFilters] = useState({ region: 'All', category: 'All' });
  const [selectedPersona, setSelectedPersona] = useState<'None' | 'CEO' | 'CFO' | 'Analyst'>('None');
  const dashboardRef = useRef<HTMLDivElement>(null);

  // Predictive State
  const [forecastResult, setForecastResult] = useState<{summary: string, points: {label: string, value: number}[]} | null>(null);
  const [forecastScenario, setForecastScenario] = useState('');
  const [forecastSuggestions, setForecastSuggestions] = useState<string[]>([]);
  const [isForecasting, setIsForecasting] = useState(false);
  
  const [scenario, setScenario] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [simulationResult, setSimulationResult] = useState<{analysis: string, impacts: {kpi: string, current: string, projected: string, change: string}[]} | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Share/Export State
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);

  // Close share menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(event.target as Node)) {
        setIsShareMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Dynamic Column Detection for Filters (Heuristic)
  const { regCol, catCol, valCol } = useMemo(() => {
    if (!rawData || rawData.length === 0) return { regCol: 'Region', catCol: 'Category', valCol: 'Sales' };
    const sample = rawData[0];
    const keys = Object.keys(sample);
    
    // Simple heuristics to find suitable filter columns
    const rCol = keys.find(k => /region|country|city|state/i.test(k)) || keys.find(k => typeof sample[k] === 'string') || 'Region';
    const cCol = keys.find(k => k !== rCol && (/category|product|segment|type/i.test(k))) || keys.find(k => k !== rCol && typeof sample[k] === 'string') || 'Category';
    const vCol = keys.find(k => typeof sample[k] === 'number') || 'Sales';
    
    return { regCol: rCol, catCol: cCol, valCol: vCol };
  }, [rawData]);

  const filterOptions = useMemo(() => {
    const regions = ['All', ...Array.from(new Set(rawData.map(d => d[regCol]).filter(Boolean)))];
    const categories = ['All', ...Array.from(new Set(rawData.map(d => d[catCol]).filter(Boolean)))];
    return { regions, categories };
  }, [rawData, regCol, catCol]);

  useEffect(() => {
    let data = rawData;
    if (filters.region !== 'All') {
      data = data.filter(d => d[regCol] === filters.region);
    }
    if (filters.category !== 'All') {
      data = data.filter(d => d[catCol] === filters.category);
    }
    setFilteredData(data);
  }, [filters, rawData, regCol, catCol]);

  // Generate Suggestions on mount
  useEffect(() => {
      if (dashboardData?.kpis) {
          const fetchSuggestions = async () => {
              try {
                  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                  const kpiSummary = dashboardData.kpis.slice(0, 5).map((k: any) => `${k.title}: ${k.value}`).join(', ');
                  const prompt = `
                    Based on these KPIs: [${kpiSummary}], generate:
                    1. 3 distinct "What-If" business scenarios (e.g., "Inflation rises 5%").
                    2. 3 distinct "Forecast" scenarios (e.g., "Maintain current growth rate", "Seasonal decline of 10%").
                    Output JSON schema: { whatIfSuggestions: string[], forecastSuggestions: string[] }
                  `;
                  
                  const response = await generateWithRetry(() => ai.models.generateContent({
                      model: 'gemini-3-flash-preview',
                      contents: prompt,
                      config: {
                          responseMimeType: 'application/json',
                          responseSchema: {
                              type: Type.OBJECT,
                              properties: {
                                  whatIfSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                                  forecastSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
                              }
                          }
                      }
                  }));
                  if (response.text) {
                      const parsed = JSON.parse(response.text);
                      setSuggestions(parsed.whatIfSuggestions || []);
                      setForecastSuggestions(parsed.forecastSuggestions || []);
                  }
              } catch (e) { console.error("Suggestion error", e); }
          };
          fetchSuggestions();
      }
  }, [dashboardData]);

  const handleFilterChange = (filterType: 'region' | 'category', value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };
  
  const generateDashboardPDF = async () => {
      const dashboardElement = dashboardRef.current;
      if (!dashboardElement) return null;

      // Reduced scale from 3 to 2 to improve performance and prevent crashes
      const scale = 2;
      
      // Wait for Graphics - slightly longer to ensure rendering
      await new Promise(resolve => setTimeout(resolve, 800));

      const canvas = await html2canvas(dashboardElement, {
          backgroundColor: '#0F172A',
          scale: scale,
          useCORS: true,
          logging: false,
          scrollY: -window.scrollY,
          // @ts-ignore
          letterRendering: true,
          onclone: (clonedDoc) => {
              const clonedElement = clonedDoc.querySelector('[data-dashboard-ref]') as HTMLElement;
              if (clonedElement) {
                  clonedElement.style.width = '1400px';
                  clonedElement.style.minWidth = '1400px';
                  clonedElement.style.height = 'auto';
                  clonedElement.style.maxHeight = 'none';
                  clonedElement.style.overflow = 'visible';
                  
                  // Hide Controls (Filters, Export buttons) in the generated PDF for a cleaner look
                  const hiddenElements = clonedElement.querySelectorAll('[data-hide-in-pdf]');
                  hiddenElements.forEach(el => (el as HTMLElement).style.display = 'none');

                  // FIX: Inject styles to reset truncation and animations for PDF
                  const style = clonedDoc.createElement('style');
                  style.innerHTML = `
                    .truncate {
                        overflow: visible !important;
                        text-overflow: clip !important;
                        white-space: normal !important;
                    }
                    * {
                        animation: none !important;
                        transition: none !important;
                        opacity: 1 !important;
                    }
                  `;
                  clonedElement.appendChild(style);

                  const textElements = clonedElement.querySelectorAll('h1, h2, h3, h4, p, span, div, li, td, th');
                  textElements.forEach((el) => {
                      const htmlEl = el as HTMLElement;
                      htmlEl.style.letterSpacing = 'normal';
                      htmlEl.style.fontVariant = 'normal';
                      htmlEl.style.textRendering = 'auto'; // 'optimizeLegibility' can sometimes cause issues in canvas
                  });
                  clonedElement.style.transform = 'none';
              }
          }
      });

      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = canvas.width / scale;
      const pdfHeight = canvas.height / scale;

      const pdf = new jsPDF({
          orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
          unit: 'px',
          format: [pdfWidth, pdfHeight]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      return pdf;
  };

  const exportToPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
        const pdf = await generateDashboardPDF();
        pdf?.save('NexusAI_Dashboard_Export.pdf');
    } catch (err) {
        console.error("Export failed", err);
        alert("Failed to export PDF. Please try again.");
    } finally {
        setIsExporting(false);
    }
  };

  const handleShare = async (platform: 'email' | 'whatsapp') => {
      if (isSharing) return;

      setIsSharing(true);
      setIsShareMenuOpen(false);

      try {
          const pdf = await generateDashboardPDF();
          if (!pdf) throw new Error("PDF Generation returned null");

          const blob = pdf.output('blob');
          const file = new File([blob], 'NexusAI_Dashboard.pdf', { type: 'application/pdf' });
          const message = "I've generated a dashboard analysis using NexusAI. Please see the attached PDF.";

          const shareData = {
              title: 'NexusAI Dashboard Analysis',
              text: message,
              files: [file]
          };

          // Try Web Share API (Mobile/Native)
          if (navigator.canShare && navigator.canShare(shareData)) {
              try {
                  await navigator.share(shareData);
                  return; // Success
              } catch (shareError: any) {
                  if (shareError.name === 'AbortError') return; // User cancelled
                  // Continue to fallback
              }
          }
          
          // Fallback (Desktop/Unsupported)
          pdf.save('NexusAI_Dashboard.pdf');
          
          if (platform === 'email') {
              setTimeout(() => {
                  window.location.href = `mailto:?subject=NexusAI Dashboard Analysis&body=${encodeURIComponent(message)}`;
              }, 1000);

          } else if (platform === 'whatsapp') {
              const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
              window.open(url, '_blank');
          }
      } catch (err) {
          console.error("Share failed", err);
          alert("Sharing failed. Please try Export to PDF instead.");
      } finally {
          setIsSharing(false);
      }
  };

  // Re-calculate KPIs based on filtered data (Basic Heuristics)
  const kpis = useMemo(() => {
     if (!filteredData.length) return dashboardData.kpis;
     const rowCount = filteredData.length;
     const totalVal = filteredData.reduce((sum, row) => sum + (Number(row[valCol]) || 0), 0);
     
     return [
        { title: `Total ${valCol}`, value: totalVal > 1000 ? `$${(totalVal / 1000).toFixed(1)}k` : `${totalVal.toFixed(0)}` },
        { title: 'Records Analyzed', value: rowCount.toLocaleString() },
        { title: `Avg ${valCol}`, value: rowCount ? `$${(totalVal / rowCount).toFixed(0)}` : '0'},
        { title: dashboardData.kpis[3]?.title || 'Active Segments', value: dashboardData.kpis[3]?.value || '-' }
     ];
  }, [filteredData, dashboardData.kpis, valCol]);

  // Dynamic Chart Generation
  const charts = useMemo(() => {
    return dashboardData.charts.map((chartConfig: any, index: number) => {
        const { groupBy, metric, aggregation, color } = chartConfig.config;
        
        const aggregated = filteredData.reduce((acc: any, row: any) => {
            let key = row[groupBy];
            if (key === undefined || key === null) key = 'Unknown';
            if (key instanceof Date) key = key.toISOString().split('T')[0];
            if (typeof key === 'string' && key.length > 20 && !isNaN(Date.parse(key))) {
                 try { key = key.split('T')[0]; } catch(e){}
            }
            if (!acc[key]) acc[key] = 0;
            if (metric === 'count') { acc[key] += 1; } else { acc[key] += (Number(row[metric]) || 0); }
            return acc;
        }, {});

        const labels = Object.keys(aggregated);
        const data = Object.values(aggregated);
        
        if (labels.length > 0 && !isNaN(Date.parse(labels[0]))) {
            const sorted = labels.map((l, i) => ({ l, d: data[i] })).sort((a, b) => new Date(a.l).getTime() - new Date(b.l).getTime());
            return { ...chartConfig, labels: sorted.map(i => i.l), data: sorted.map(i => i.d as number), bgColor: getColor(color || 'purple', 0.2), borderColor: getColor(color || 'purple', 1) };
        }

        return { ...chartConfig, labels, data, bgColor: getColor(color || 'purple', 0.2), borderColor: getColor(color || 'purple', 1) };
    });
  }, [filteredData, dashboardData.charts]);

  // Predictive Handlers
  const handleGenerateForecast = async (override?: string) => {
    const activeScenario = typeof override === 'string' ? override : forecastScenario;
    if (typeof override === 'string') setForecastScenario(activeScenario);

    setIsForecasting(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const trendChart = charts.find((c: any) => c.chartType === 'line' || c.chartType === 'area') || charts[0];
        const contextLabels = trendChart.labels.slice(-10);
        const contextData = trendChart.data.slice(-10);
        const prompt = `
            You are a business forecasting engine. 
            Historical Data: ${JSON.stringify({ labels: contextLabels, values: contextData })}. 
            Forecast Scenario: "${activeScenario || 'Project naturally based on historical trends'}".
            Task: Predict the next 3 logical data points accounting for the scenario. 
            Output JSON schema: { summary: string, points: { label: string, value: number }[] }.
        `;
        
        const response = await generateWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: { type: Type.STRING },
                        points: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.NUMBER } }, required: ["label", "value"] } }
                    },
                    required: ["summary", "points"]
                }
            }
        }));
        
        if (response.text) { setForecastResult(JSON.parse(response.text)); }
    } catch (e) { console.error(e); setForecastResult({ summary: "Forecasting unavailable (Quota Exceeded).", points: [] }); } finally { setIsForecasting(false); }
  };

  const handleRunSimulation = async (override?: string) => {
    const activeScenario = typeof override === 'string' ? override : scenario;
    if (!activeScenario.trim()) return;
    if (typeof override === 'string') setScenario(activeScenario);
    setIsSimulating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const kpiSummary = kpis.map((k: any) => ({ title: k.title, value: k.value }));
        const prompt = `Context: Business KPIs: ${JSON.stringify(kpiSummary)}. Scenario: "${activeScenario}". Task: Simulate impact. Output JSON schema: { analysis: string, impacts: { kpi: string, current: string, projected: string, change: string }[] }.`;
        
        const response = await generateWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        analysis: { type: Type.STRING },
                        impacts: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { kpi: { type: Type.STRING }, current: { type: Type.STRING }, projected: { type: Type.STRING }, change: { type: Type.STRING } }, required: ["kpi", "current", "projected", "change"] } }
                    },
                    required: ["analysis", "impacts"]
                }
            }
        }));

        if (response.text) { setSimulationResult(JSON.parse(response.text)); }
    } catch (e) { console.error(e); setSimulationResult({ analysis: "Simulation unavailable (Quota Exceeded).", impacts: [] }); } finally { setIsSimulating(false); }
  };

  const handleUndoForecast = () => {
    setForecastResult(null);
    setForecastScenario('');
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-8" ref={dashboardRef} data-dashboard-ref>
      {/* Header & Controls */}
      <header className="mb-8 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Management Summary</h1>
        </div>
        <div className="flex items-center gap-2" data-hide-in-pdf>
            {/* Persona Filter */}
            <div className="relative group mr-2">
                 <select 
                    value={selectedPersona} 
                    onChange={e => setSelectedPersona(e.target.value as any)} 
                    className="bg-slate-700 text-white text-sm font-semibold rounded-lg pl-4 pr-8 py-2 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer hover:bg-slate-600 transition-colors"
                >
                    <option value="None">Persona: None</option>
                    <option value="CEO">Persona: CEO</option>
                    <option value="CFO">Persona: CFO</option>
                    <option value="Analyst">Persona: Analyst</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>

            <FilterDropdown label={regCol} options={filterOptions.regions} value={filters.region} onChange={(v) => handleFilterChange('region', v)} />
            <FilterDropdown label={catCol} options={filterOptions.categories} value={filters.category} onChange={(v) => handleFilterChange('category', v)} />
            
            {/* Export & Share Group */}
            <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-600 relative" ref={shareMenuRef}>
                 <button 
                    onClick={exportToPdf} 
                    disabled={isExporting}
                    className="px-4 py-1.5 text-sm font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {isExporting ? (
                         <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Generating...</span>
                         </>
                    ) : 'Export to PDF'}
                </button>
                <div className="w-[1px] h-6 bg-slate-600 mx-1"></div>
                <button 
                    onClick={() => setIsShareMenuOpen(!isShareMenuOpen)} 
                    className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-md transition-colors relative"
                    title="Share Analysis"
                >
                    {isSharing ? <div className="w-4 h-4 rounded-full border-2 border-slate-400 border-t-transparent animate-spin"></div> : <ShareIcon />}
                </button>

                {/* Share Dropdown Menu */}
                {isShareMenuOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-20 animate-fade-in">
                        <div className="py-1">
                            <button onClick={() => handleShare('email')} className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center transition-colors">
                                <EmailIcon />
                                Share via Email
                            </button>
                            <button onClick={() => handleShare('whatsapp')} className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center transition-colors">
                                <WhatsAppIcon />
                                Share via WhatsApp
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </header>
      
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {kpis.map((kpi: any, i: number) => (
            <div key={i} className="bg-slate-800 p-6 rounded-lg border border-slate-700">
                <p className="text-sm text-slate-400 capitalize">{kpi.title}</p>
                <p className="text-3xl lg:text-4xl font-bold text-white mt-2 truncate" title={String(kpi.value)}>{kpi.value}</p>
            </div>
        ))}
      </div>

      {/* Dynamic Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {charts.map((chart: any, i: number) => {
              const isWide = chart.chartType === 'line' || chart.chartType === 'area';
              const colSpan = isWide ? 'md:col-span-2 lg:col-span-2' : 'col-span-1';
              const minHeightClass = chart.chartType === 'doughnut' ? 'min-h-[280px]' : 'min-h-[320px]';
              
              const dataSet = {
                  labels: chart.labels,
                  datasets: [{
                      label: chart.title,
                      data: chart.data,
                      backgroundColor: chart.chartType === 'doughnut' ? 
                        ['#8b5cf6', '#3b82f6', '#14b8a6', '#ec4899', '#f97316', '#6366f1'] : 
                        chart.bgColor,
                      borderColor: chart.borderColor,
                      borderWidth: chart.chartType === 'doughnut' ? 0 : 2,
                      fill: chart.chartType === 'area',
                      tension: 0.3
                  }]
              };

              // Determine active persona content
              const personaKey = selectedPersona.toLowerCase();
              const commentary = chart.personaCommentary?.[personaKey];
              let activeIcon = null;
              let borderColor = 'border-slate-700';
              
              if (selectedPersona === 'CEO') {
                  activeIcon = <CEOIcon small />;
                  borderColor = 'border-purple-500/50';
              } else if (selectedPersona === 'CFO') {
                  activeIcon = <CFOIcon small />;
                  borderColor = 'border-emerald-500/50';
              } else if (selectedPersona === 'Analyst') {
                  activeIcon = <AnalystIcon small />;
                  borderColor = 'border-blue-500/50';
              }

              return (
                  <div key={i} className={`${colSpan} bg-slate-800 p-6 rounded-lg border ${selectedPersona !== 'None' ? borderColor : 'border-slate-700'} ${minHeightClass} flex flex-col transition-colors duration-300`}>
                      <h3 className="text-lg font-semibold text-white mb-4">{chart.title}</h3>
                      <div className="flex-grow relative mb-2">
                          {chart.chartType === 'line' || chart.chartType === 'area' ? <Line options={chartOptionsBase} data={dataSet} /> :
                           chart.chartType === 'bar' ? <Bar options={{...chartOptionsBase, indexAxis: 'x'}} data={dataSet} /> :
                           chart.chartType === 'doughnut' ? 
                            <div className="h-[220px] w-full flex justify-center">
                                <Doughnut 
                                    options={{
                                        ...chartOptionsBase, 
                                        cutout: '70%',
                                        scales: {
                                            x: { display: false },
                                            y: { display: false }
                                        }
                                    }} 
                                    data={dataSet} 
                                />
                            </div> :
                           <Bar options={chartOptionsBase} data={dataSet} />
                          }
                      </div>
                      
                      {/* Persona Commentary Footer */}
                      {selectedPersona !== 'None' && commentary && (
                          <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-start animate-fade-in">
                               <div className="flex-shrink-0 mt-0.5">
                                   {activeIcon}
                               </div>
                               <div className="text-sm text-slate-300 leading-snug">
                                   <span className="font-semibold text-white mr-1">{selectedPersona}:</span>
                                   {commentary}
                               </div>
                          </div>
                      )}
                  </div>
              );
          })}
      </div>

      {/* Predictive Intelligence Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Forecasting Card */}
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-purple-400">
                      <TrendIcon />
                      <h3 className="text-lg font-bold text-white">Forecasting</h3>
                  </div>
                  {forecastResult && (
                      <button 
                        onClick={handleUndoForecast}
                        className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-700/50 hover:bg-slate-700 px-2 py-1 rounded"
                        title="Undo Forecast"
                      >
                          <UndoIcon />
                          Undo
                      </button>
                   )}
              </div>
              <p className="text-slate-400 text-sm mb-4">
                  Project future performance based on custom scenarios or trends.
              </p>

              {/* Forecast Suggestions */}
              {!forecastResult && forecastSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4 animate-fade-in">
                      <span className="text-xs text-slate-500 w-full mb-1">Suggested Scenarios:</span>
                      {forecastSuggestions.map((s, i) => (
                          <button
                              key={i}
                              onClick={() => handleGenerateForecast(s)}
                              disabled={isForecasting}
                              className="text-xs px-3 py-2 bg-slate-700/50 hover:bg-purple-500/10 hover:text-purple-400 hover:border-purple-500/50 border border-slate-600/50 rounded-xl transition-all text-slate-300 whitespace-normal text-left h-auto"
                          >
                              {s}
                          </button>
                      ))}
                  </div>
              )}
              
              {forecastResult && (
                  <div className="mb-4 animate-fade-in">
                      <div className="p-3 bg-slate-900/50 rounded border border-purple-500/30 text-slate-200 text-sm mb-4">
                        {forecastResult.summary}
                      </div>
                      {/* Forecast Chart */}
                      {forecastResult.points.length > 0 && (
                        <div className="h-[150px] w-full">
                            <Line 
                                options={{ ...chartOptionsBase, plugins: { ...chartOptionsBase.plugins, legend: { display: false } } }} 
                                data={{
                                    labels: forecastResult.points.map(p => p.label),
                                    datasets: [{
                                        label: 'Projected',
                                        data: forecastResult.points.map(p => p.value),
                                        borderColor: '#A855F7',
                                        backgroundColor: 'rgba(168, 85, 247, 0.2)',
                                        borderDash: [5, 5],
                                        tension: 0.4
                                    }]
                                }}
                            />
                        </div>
                      )}
                  </div>
              )}

              <div className="mt-auto flex gap-2 pt-4">
                   <input 
                    type="text" 
                    value={forecastScenario}
                    onChange={(e) => setForecastScenario(e.target.value)}
                    placeholder="e.g., Linear growth of 15%"
                    className="flex-grow bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  />
                  <button 
                    onClick={() => handleGenerateForecast()} 
                    disabled={isForecasting}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors flex justify-center items-center whitespace-nowrap"
                  >
                      {isForecasting ? <span className="animate-pulse">...</span> : "Forecast"}
                  </button>
              </div>
          </div>

          {/* What-If Analysis Card */}
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 flex flex-col">
               <div className="flex items-center justify-between mb-4">
                   <div className="flex items-center text-teal-400">
                      <BeakerIcon />
                      <h3 className="text-lg font-bold text-white">What-If Analysis</h3>
                   </div>
                   {simulationResult && (
                      <button 
                        onClick={() => setSimulationResult(null)}
                        className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-700/50 hover:bg-slate-700 px-2 py-1 rounded"
                        title="Undo Analysis"
                      >
                          <UndoIcon />
                          Undo
                      </button>
                   )}
              </div>
              <p className="text-slate-400 text-sm mb-4">
                  Simulate scenarios to understand potential impact on KPIs.
              </p>

              {/* Suggested Scenarios */}
              {!simulationResult && suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4 animate-fade-in">
                      <span className="text-xs text-slate-500 w-full mb-1">Suggested Scenarios:</span>
                      {suggestions.map((s, i) => (
                          <button
                              key={i}
                              onClick={() => handleRunSimulation(s)}
                              disabled={isSimulating}
                              className="text-xs px-3 py-2 bg-slate-700/50 hover:bg-teal-500/10 hover:text-teal-400 hover:border-teal-500/50 border border-slate-600/50 rounded-xl transition-all text-slate-300 whitespace-normal text-left h-auto"
                          >
                              {s}
                          </button>
                      ))}
                  </div>
              )}

              {simulationResult && (
                   <div className="mb-4 animate-fade-in">
                      <div className="p-3 bg-slate-900/50 rounded border border-teal-500/30 text-slate-200 text-sm mb-4">
                          {simulationResult.analysis}
                      </div>
                      {/* Impact Table */}
                      {simulationResult.impacts.length > 0 && (
                          <div className="overflow-x-auto">
                              <table className="w-full text-xs text-left text-slate-300">
                                  <thead className="text-xs uppercase bg-slate-700/50 text-slate-400">
                                      <tr>
                                          <th className="px-2 py-2">KPI</th>
                                          <th className="px-2 py-2 text-right">Proj.</th>
                                          <th className="px-2 py-2 text-right">Chg.</th>
                                      </tr>
                                  </thead>
                                  <tbody>
                                      {simulationResult.impacts.map((imp, idx) => (
                                          <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                              <td className="px-2 py-2 font-medium">{imp.kpi}</td>
                                              <td className="px-2 py-2 text-right">{imp.projected}</td>
                                              <td className={`px-2 py-2 text-right font-bold ${imp.change.includes('-') ? 'text-red-400' : 'text-emerald-400'}`}>
                                                  {imp.change}
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      )}
                  </div>
              )}

              <div className="mt-auto flex gap-2 pt-4">
                  <input 
                    type="text" 
                    value={scenario}
                    onChange={(e) => setScenario(e.target.value)}
                    placeholder="e.g., Inflation rises by 5%"
                    className="flex-grow bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                  />
                  <button 
                    onClick={() => handleRunSimulation()} 
                    disabled={isSimulating || !scenario}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                  >
                      {isSimulating ? "..." : "Simulate"}
                  </button>
              </div>
          </div>
      </div>

      {/* Executive Summary */}
      <div className="bg-slate-800 p-8 rounded-lg border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Executive Summary
        </h3>
        <p className="text-slate-300 leading-relaxed text-lg">{dashboardData.managementSummary}</p>
        
        {/* Persona Specific Executive Summary */}
        {selectedPersona !== 'None' && dashboardData.personaExecutiveSummary && (
             <div className="mt-8 pt-8 border-t border-slate-700/50 animate-fade-in">
                  <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-shrink-0">
                        {selectedPersona === 'CEO' && <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/20"><CEOIcon small={false} /></div>}
                        {selectedPersona === 'CFO' && <div className="p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20"><CFOIcon small={false} /></div>}
                        {selectedPersona === 'Analyst' && <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20"><AnalystIcon small={false} /></div>}
                      </div>
                      <div>
                           <h4 className={`text-xl font-bold mb-3 ${
                              selectedPersona === 'CEO' ? 'text-purple-400' : 
                              selectedPersona === 'CFO' ? 'text-emerald-400' : 'text-blue-400'
                          }`}>
                              {selectedPersona} Perspective
                          </h4>
                          <p className="text-slate-300 leading-relaxed text-lg">
                              {dashboardData.personaExecutiveSummary[selectedPersona.toLowerCase()]}
                          </p>
                      </div>
                  </div>
             </div>
        )}
      </div>
    </div>
  );
};

const FilterDropdown: React.FC<{label: string, options: string[], value: string, onChange: (v: string) => void}> = ({ label, options, value, onChange }) => (
    <div className="relative group">
        <select value={value} onChange={e => onChange(e.target.value)} className="bg-slate-700 text-white text-sm font-semibold rounded-lg pl-4 pr-8 py-2 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer hover:bg-slate-600 transition-colors">
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
             <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
        </div>
        <div className="absolute bottom-full mb-1 left-0 text-xs text-slate-400 capitalize opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Filter by {label}</div>
    </div>
);

export default Dashboard;
