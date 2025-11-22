import React, { useState } from 'react';
import { UploadSection } from './components/UploadSection';
import { ResultsTable } from './components/ResultsTable';
import { SeoEntry } from './types';
import { parseExcel, fileToBase64, getMimeType } from './utils/fileHelpers';
import { generateSeoPage } from './services/geminiService';
import { Play, Zap, X, Code2 } from 'lucide-react';

function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [targetUrl, setTargetUrl] = useState<string>("");
  const [entries, setEntries] = useState<SeoEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    setErrorMsg(null);
  };

  const handleExcelUpload = async (file: File) => {
    try {
      setExcelFile(file);
      const parsedData = await parseExcel(file);
      setEntries(parsedData);
      setErrorMsg(null);
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to parse Excel file. Ensure it has 'Keyword' and 'Location' columns.");
      setExcelFile(null);
    }
  };

  const startGeneration = async () => {
    if (!imageFile || entries.length === 0) {
      setErrorMsg("Please upload both a reference image and an Excel file.");
      return;
    }

    setIsProcessing(true);
    
    try {
      const imageBase64 = await fileToBase64(imageFile);
      const mimeType = getMimeType(imageFile);

      // Process sequentially to avoid rate limits, or in small batches
      // For demo, let's do sequential to be safe with tokens
      const newEntries = [...entries];

      for (let i = 0; i < newEntries.length; i++) {
        if (newEntries[i].status === 'completed') continue;

        // Update status to generating
        newEntries[i].status = 'generating';
        setEntries([...newEntries]);

        try {
          const html = await generateSeoPage(
            imageBase64, 
            mimeType, 
            newEntries[i].keyword, 
            newEntries[i].location,
            targetUrl
          );
          
          newEntries[i].generatedHtml = html;
          newEntries[i].status = 'completed';
        } catch (err: any) {
          newEntries[i].status = 'failed';
          newEntries[i].error = err.message || "Generation failed";
        }
        
        // Update state after each row
        setEntries([...newEntries]);
      }

    } catch (err: any) {
        setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
               <Zap className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">SEO Page Generator <span className="text-indigo-600">AI</span></h1>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-semibold mb-6 text-gray-800 flex items-center">
                <Code2 className="w-5 h-5 mr-2 text-gray-500" />
                Configuration
            </h2>
            <UploadSection 
              onImageUpload={handleImageUpload}
              onExcelUpload={handleExcelUpload}
              onUrlChange={setTargetUrl}
              imageFile={imageFile}
              excelFile={excelFile}
              targetUrl={targetUrl}
            />

            {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {errorMsg}
            </div>
            )}

            <div className="flex justify-end">
            <button
                onClick={startGeneration}
                disabled={isProcessing || !imageFile || entries.length === 0}
                className={`
                flex items-center justify-center px-6 py-3 rounded-lg text-base font-medium text-white shadow-lg transition-all
                ${isProcessing || !imageFile || entries.length === 0 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl hover:-translate-y-0.5'}
                `}
            >
                {isProcessing ? (
                <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Generating Pages...
                </>
                ) : (
                <>
                    <Play className="w-5 h-5 mr-2" fill="currentColor" />
                    Start Generation
                </>
                )}
            </button>
            </div>
        </div>

        {/* Results Section */}
        <ResultsTable 
          entries={entries} 
          onPreview={(entry) => setPreviewHtml(entry.generatedHtml || null)}
          isProcessing={isProcessing}
        />

      </main>

      {/* Preview Modal */}
      {previewHtml && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800">Page Preview</h3>
              <button 
                onClick={() => setPreviewHtml(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 bg-gray-100 p-4 overflow-hidden">
               <iframe 
                 srcDoc={previewHtml}
                 className="w-full h-full bg-white shadow-lg rounded-lg border border-gray-200"
                 title="Preview"
               />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;