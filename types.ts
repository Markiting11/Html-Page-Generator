export interface SeoEntry {
  id: string;
  keyword: string;
  location: string;
  status: 'idle' | 'generating' | 'completed' | 'failed';
  generatedHtml?: string;
  error?: string;
}

export interface ExcelRow {
  [key: string]: string | number;
}

export enum GenerationModel {
  FLASH = 'gemini-2.5-flash',
  PRO = 'gemini-3-pro-preview'
}