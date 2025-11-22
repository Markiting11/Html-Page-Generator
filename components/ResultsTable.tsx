import React from 'react';
import { SeoEntry } from '../types';
import { CheckCircle, Loader2, AlertCircle, Eye, Download, Code } from 'lucide-react';

interface ResultsTableProps {
  entries: SeoEntry[];
  onPreview: (entry: SeoEntry) => void;
  isProcessing: boolean;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({ entries, onPreview, isProcessing }) => {
  const downloadHtml = (entry: SeoEntry) => {
    if (!entry.generatedHtml) return;
    const blob = new Blob([entry.generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entry.keyword.replace(/\s+/g, '-')}-${entry.location.replace(/\s+/g, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (entries.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <h3 className="font-semibold text-gray-700">Generation Queue ({entries.length})</h3>
        <div className="text-sm text-gray-500">
            Completed: {entries.filter(e => e.status === 'completed').length} / {entries.length}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
            <tr>
              <th className="p-4">Status</th>
              <th className="p-4">Keyword</th>
              <th className="p-4">Location</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  {entry.status === 'idle' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Pending</span>}
                  {entry.status === 'generating' && <span className="inline-flex items-center text-blue-600"><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</span>}
                  {entry.status === 'completed' && <span className="inline-flex items-center text-green-600"><CheckCircle className="w-4 h-4 mr-2" /> Ready</span>}
                  {entry.status === 'failed' && <span className="inline-flex items-center text-red-600" title={entry.error}><AlertCircle className="w-4 h-4 mr-2" /> Failed</span>}
                </td>
                <td className="p-4 font-medium text-gray-900">{entry.keyword}</td>
                <td className="p-4 text-gray-600">{entry.location}</td>
                <td className="p-4 text-right space-x-2">
                  {entry.status === 'completed' && (
                    <>
                      <button 
                        onClick={() => onPreview(entry)}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" /> Preview
                      </button>
                      <button 
                        onClick={() => downloadHtml(entry)}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent shadow-sm text-xs font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <Download className="w-3.5 h-3.5 mr-1.5" /> HTML
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};