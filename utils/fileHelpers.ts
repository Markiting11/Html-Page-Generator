import * as XLSX from 'xlsx';
import { SeoEntry } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove data:image/png;base64, prefix for API
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error("Failed to convert file to base64"));
      }
    };
    reader.onerror = error => reject(error);
  });
};

export const getMimeType = (file: File): string => {
    return file.type;
}

export const parseExcel = async (file: File): Promise<SeoEntry[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet) as any[];

        // Normalize keys to lowercase to find keyword/location
        const entries: SeoEntry[] = jsonData.map((row) => {
           // Basic fuzzy matching for column names
           const keys = Object.keys(row);
           const keywordKey = keys.find(k => k.toLowerCase().includes('keyword')) || keys[0];
           const locationKey = keys.find(k => k.toLowerCase().includes('location')) || keys[1];

           return {
             id: uuidv4(),
             keyword: row[keywordKey] || 'Service',
             location: row[locationKey] || 'General',
             status: 'idle'
           };
        });

        resolve(entries);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};