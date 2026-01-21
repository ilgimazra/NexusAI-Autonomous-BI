
import React, { useState, useRef, DragEvent, ChangeEvent } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const UploadIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12 text-gray-500 transition-colors duration-300 group-hover:text-purple-400"> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path> <polyline points="17 8 12 3 7 8"></polyline> <line x1="12" y1="3" x2="12" y2="15"></line> </svg> );
const ChartIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12 text-gray-500 transition-colors duration-300 group-hover:text-teal-400"> <path d="M3 3v18h18"></path> <path d="M18.7 8a2 2 0 0 1 0 2.8l-6 6a2 2 0 0 1-2.8 0l-4-4a2 2 0 0 1 0-2.8l6-6a2 2 0 0 1 2.8 0l4 4z"></path> </svg> );

const sampleData = [ { Date: '2023-10-01', Region: 'North America', Category: 'Electronics', Sales: 15000, UnitsSold: 120 }, { Date: '2023-10-01', Region: 'Europe', Category: 'Clothing', Sales: 8000, UnitsSold: 300 }, { Date: '2023-10-02', Region: 'North America', Category: 'Books', Sales: 2500, UnitsSold: 180 }, { Date: '2023-10-02', Region: 'Asia', Category: 'Electronics', Sales: 12000, UnitsSold: 90 }, { Date: '2023-10-03', Region: 'Europe', Category: 'Electronics', Sales: 18000, UnitsSold: 150 }, { Date: '2023-10-03', Region: 'North America', Category: 'Clothing', Sales: 6000, UnitsSold: 250 }, { Date: '2023-11-01', Region: 'North America', Category: 'Electronics', Sales: 18000, UnitsSold: 140 }, { Date: '2023-11-01', Region: 'Europe', Category: 'Clothing', Sales: 9500, UnitsSold: 350 }, { Date: '2023-11-02', Region: 'North America', Category: 'Books', Sales: 3000, UnitsSold: 200 }, { Date: '2023-11-02', Region: 'Asia', Category: 'Electronics', Sales: 14000, UnitsSold: 110 }, { Date: '2023-12-01', Region: 'Europe', Category: 'Electronics', Sales: 22000, UnitsSold: 180 }, { Date: '2023-12-01', Region: 'North America', Category: 'Clothing', Sales: 7500, UnitsSold: 280 } ];

interface EntryScreenProps {
    onStartAnalysis: (data: any[], fileName: string) => void;
    error: string | null;
}

const EntryScreen: React.FC<EntryScreenProps> = ({ onStartAnalysis, error }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [internalError, setInternalError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileParse = (file: File) => {
        setInternalError(null);
        if (file.name.toLowerCase().endsWith('.csv')) {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                dynamicTyping: true,
                complete: (results) => {
                    if (results.errors.length) {
                        setInternalError('Failed to parse CSV file.');
                    } else {
                        onStartAnalysis(results.data, file.name);
                    }
                },
            });
        } else if (file.name.toLowerCase().endsWith('.xls') || file.name.toLowerCase().endsWith('.xlsx')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = e.target?.result;
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "", raw: false });
                    onStartAnalysis(jsonData, file.name);
                } catch (err) {
                    setInternalError('Failed to parse Excel file.');
                }
            };
            reader.readAsArrayBuffer(file);
        } else {
            setInternalError('Invalid file type. Please upload a CSV or Excel file.');
        }
    };
    
    const onUploadClick = () => fileInputRef.current?.click();
    const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => { if (e.target.files?.[0]) handleFileParse(e.target.files[0]); };
    const handleDragEnter = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
    const handleDragOver = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
    const handleDrop = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleFileParse(e.dataTransfer.files[0]); };

    return (
        <div className="flex-grow flex items-center justify-center py-16 sm:py-24">
            <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
                <div 
                    onClick={onUploadClick}
                    onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop}
                    className={`group relative p-8 bg-slate-800/50 border-2 border-dashed rounded-xl transition-all duration-300 flex flex-col justify-center items-center text-center cursor-pointer hover:border-purple-400 hover:bg-slate-800 ${isDragging ? 'border-purple-400 bg-purple-500/10' : 'border-slate-700'}`}>
                     <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} accept=".csv, .xls, .xlsx, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" />
                    <UploadIcon />
                    <h2 className="mt-4 text-xl font-bold text-white">Upload Dataset</h2>
                    <p className="mt-2 text-sm text-slate-400">Drag & drop or click to upload your CSV/Excel file</p>
                </div>

                <div 
                    onClick={() => onStartAnalysis(sampleData, "Sample_Sales_Data.csv")}
                    className="group relative p-8 bg-slate-800/50 border-2 border-slate-700 rounded-xl transition-all duration-300 flex flex-col justify-center items-center text-center cursor-pointer hover:border-teal-400 hover:bg-slate-800">
                    <ChartIcon />
                    <h2 className="mt-4 text-xl font-bold text-white">Analyze with Sample Data</h2>
                    <p className="mt-2 text-sm text-slate-400">Use a pre-loaded dataset to see the dashboard in action</p>
                </div>
                
                {(error || internalError) && (
                    <p className="md:col-span-2 text-center text-red-400 mt-4">{error || internalError}</p>
                )}
            </div>
        </div>
    );
};

export default EntryScreen;
