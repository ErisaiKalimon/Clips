/**
 * API client for video clip generation
 */

export interface GenerateClipsParams {
  youtubeUrl: string;
  timeRange: { start: number; end: number };
  clipLength: string;
  captionStyle: number;
  videoLayout: string;
  clipCount: number;
  provider?: 'gemini' | 'zai';
}

export interface Clip {
  id: number;
  startTime: number;
  endTime: number;
  title: string;
  description?: string;
}

export interface GenerateResponse {
  success: boolean;
  provider: string;
  clips: Clip[];
  metadata: {
    generatedWith: string;
    totalDuration: number;
  };
}

export async function generateClips(params: GenerateClipsParams): Promise<GenerateResponse> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate clips');
  }

  return response.json();
}

export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
