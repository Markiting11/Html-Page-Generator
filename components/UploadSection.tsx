import React from 'react';
import { FileSpreadsheet, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';

interface UploadSectionProps {
  onImageUpload: (file: File) => void;
  onExcelUpload: (file: File) => void;
  onUrlChange: (url: string) => void;
  imageFile: File | null;
  excelFile: File | null;
  targetUrl: string;
}

export const UploadSection: React.FC<UploadSectionProps> = ({
  onImageUpload,
  onExcelUpload,
  onUrlChange,
  imageFile,
  excelFile,
  targetUrl
}) => {

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleExcelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onExcelUpload(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image Upload */}
        <div className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors ${imageFile ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500'}`}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            id="image-upload"
          />
          <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center text-center w-full">
            <div className={`p-4 rounded-full mb-4 ${imageFile ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
              <ImageIcon size={32} />
            </div>
            <h3 className="font-semibold text-lg text-gray-800">1. Upload Reference Design</h3>
            <p className="text-sm text-gray-500 mt-2">
              {imageFile ? imageFile.name : "Upload an image/screenshot of the design you want to clone."}
            </p>
          </label>
        </div>

        {/* Excel Upload */}
        <div className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors ${excelFile ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500'}`}>
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleExcelChange}
            className="hidden"
            id="excel-upload"
          />
          <label htmlFor="excel-upload" className="cursor-pointer flex flex-col items-center text-center w-full">
            <div className={`p-4 rounded-full mb-4 ${excelFile ? 'bg-green-100 text-green-600' : 'bg-emerald-100 text-emerald-600'}`}>
              <FileSpreadsheet size={32} />
            </div>
            <h3 className="font-semibold text-lg text-gray-800">2. Upload Keywords</h3>
            <p className="text-sm text-gray-500 mt-2">
              {excelFile ? excelFile.name : "Upload Excel (.xlsx) with 'Keyword' and 'Location' columns."}
            </p>
          </label>
        </div>
      </div>

      {/* URL Input */}
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
        <div className="flex items-start space-x-4">
            <div className="mt-1 p-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                <LinkIcon className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1">
                <label htmlFor="target-url" className="block text-sm font-medium text-gray-700 mb-1">
                    3. Target Website Link (Optional)
                </label>
                <input
                    type="url"
                    id="target-url"
                    placeholder="https://yourwebsite.com/contact"
                    value={targetUrl}
                    onChange={(e) => onUrlChange(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
                <p className="text-xs text-gray-500 mt-1">
                    This link will be intelligently applied to Call-to-Action buttons (e.g., "Book Now") and Logos.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};