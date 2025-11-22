import { SubtitleItem } from '../types';

/**
 * Converts an SRT time string (00:00:01,450) to seconds (1.45).
 */
const timeToSeconds = (timeString: string): number => {
  const [time, milliseconds] = timeString.split(',');
  const [hours, minutes, seconds] = time.split(':').map(parseFloat);
  return (hours * 3600) + (minutes * 60) + seconds + (parseFloat(milliseconds) / 1000);
};

/**
 * Parses raw SRT file content into an array of SubtitleItem.
 */
export const parseSRT = (data: string): SubtitleItem[] => {
  // Normalize line endings
  const normalizedData = data.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = normalizedData.split('\n\n');

  const subtitles: SubtitleItem[] = [];

  blocks.forEach((block) => {
    const lines = block.trim().split('\n');
    if (lines.length >= 3) {
      // Line 1: ID
      const id = parseInt(lines[0], 10);
      
      // Line 2: Time range (00:00:01,000 --> 00:00:04,000)
      const timeLine = lines[1];
      if (!timeLine || !timeLine.includes('-->')) return;
      
      const [startStr, endStr] = timeLine.split(' --> ');
      
      // Line 3+: Text content
      const text = lines.slice(2).join(' ');

      if (!isNaN(id) && startStr && endStr) {
        subtitles.push({
          id,
          startTime: timeToSeconds(startStr.trim()),
          endTime: timeToSeconds(endStr.trim()),
          text: text.replace(/<[^>]*>/g, '') // Remove HTML tags if any
        });
      }
    }
  });

  return subtitles;
};