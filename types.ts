export interface SubtitleItem {
  id: number;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

export interface DictionaryData {
  word: string;
  definition: string;
  phonetic?: string;
  partOfSpeech: string;
  exampleSentence: string;
  translation?: string; // Optional translation context
}

export interface DictionaryState {
  isOpen: boolean;
  isLoading: boolean;
  data: DictionaryData | null;
  position: { x: number; y: number } | null; // For positioning the popover
}

export enum UploadType {
  AUDIO = 'audio',
  SUBTITLE = 'subtitle'
}