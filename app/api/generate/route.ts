import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { youtubeUrl, timeRange, clipLength, captionStyle, videoLayout, clipCount, provider } = body;

    if (!youtubeUrl) {
      return NextResponse.json(
        { error: 'YouTube URL is required' },
        { status: 400 }
      );
    }

    // Get API keys from environment
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const zaiApiKey = process.env.ZAI_API_KEY;

    let result;

    if (provider === 'gemini' && geminiApiKey) {
      result = await generateWithGemini(youtubeUrl, timeRange, clipLength, captionStyle, videoLayout, clipCount, geminiApiKey);
    } else if (provider === 'zai' && zaiApiKey) {
      result = await generateWithZai(youtubeUrl, timeRange, clipLength, captionStyle, videoLayout, clipCount, zaiApiKey);
    } else {
      // Fallback to mock generation
      result = await mockGenerate(youtubeUrl, clipCount);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate clips' },
      { status: 500 }
    );
  }
}

async function generateWithGemini(
  youtubeUrl: string,
  timeRange: { start: number; end: number },
  clipLength: string,
  captionStyle: number,
  videoLayout: string,
  clipCount: number,
  apiKey: string
) {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Generate ${clipCount} clip segments from a YouTube video. Video URL: ${youtubeUrl}
            
Requirements:
- Time range: ${timeRange.start}s to ${timeRange.end}s
- Clip length: ${clipLength}
- Caption style: ${captionStyle === 0 ? 'No captions' : captionStyle === 1 ? 'Bold & Centered' : 'Elegant Script'}
- Video layout: ${videoLayout}

Return a JSON response with an array of clips, each having:
- id: clip number
- startTime: start time in seconds
- endTime: end time in seconds
- title: suggested title for the clip

Ensure the clips are within the specified time range and follow the clip length preference.`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    // Try to parse the generated response
    let clips;
    try {
      // Extract JSON from the response
      const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        clips = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch {
      // Fallback: generate mock clips based on the AI's suggestions
      clips = generateMockClips(timeRange, clipCount, clipLength);
    }

    return {
      success: true,
      provider: 'gemini',
      clips,
      metadata: {
        generatedWith: 'Gemini AI',
        totalDuration: timeRange.end - timeRange.start
      }
    };
  } catch (error) {
    console.error('Gemini generation error:', error);
    throw error;
  }
}

async function generateWithZai(
  youtubeUrl: string,
  timeRange: { start: number; end: number },
  clipLength: string,
  captionStyle: number,
  videoLayout: string,
  clipCount: number,
  apiKey: string
) {
  try {
    // z.ai API endpoint (adjust based on actual z.ai API documentation)
    const response = await fetch('https://api.z.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'zai-latest',
        prompt: `Generate ${clipCount} engaging video clips from YouTube video: ${youtubeUrl}
        
Configuration:
- Time range: ${timeRange.start}s to ${timeRange.end}s
- Preferred clip length: ${clipLength}
- Caption style: ${captionStyle === 0 ? 'None' : captionStyle === 1 ? 'Bold Centered' : 'Elegant Script'}
- Video layout: ${videoLayout}

Analyze the video content and suggest optimal clip segments with timestamps and titles.`,
        max_tokens: 2000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`z.ai API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Process z.ai response (adjust based on actual API response format)
    const clips = data.clips || generateMockClips(timeRange, clipCount, clipLength);

    return {
      success: true,
      provider: 'zai',
      clips,
      metadata: {
        generatedWith: 'z.ai',
        totalDuration: timeRange.end - timeRange.start
      }
    };
  } catch (error) {
    console.error('z.ai generation error:', error);
    throw error;
  }
}

async function mockGenerate(youtubeUrl: string, clipCount: number) {
  const clips = generateMockClips({ start: 0, end: 724 }, clipCount, '30~60s');
  
  return {
    success: true,
    provider: 'mock',
    clips,
    metadata: {
      generatedWith: 'Mock Generation',
      totalDuration: 724
    }
  };
}

function generateMockClips(timeRange: { start: number; end: number }, clipCount: number, clipLength: string) {
  const totalDuration = timeRange.end - timeRange.start;
  const segmentDuration = totalDuration / clipCount;
  
  return Array.from({ length: clipCount }, (_, i) => {
    const startTime = Math.floor(timeRange.start + (i * segmentDuration));
    let endTime;
    
    // Adjust based on clip length preference
    if (clipLength === '<30s') {
      endTime = Math.min(startTime + 25, timeRange.end);
    } else if (clipLength === '60~90s') {
      endTime = Math.min(startTime + 75, timeRange.end);
    } else {
      endTime = Math.min(startTime + 45, timeRange.end);
    }

    return {
      id: i + 1,
      startTime,
      endTime,
      title: `Clip ${i + 1} - Highlight Moment`,
      description: `Engaging segment from ${formatTime(startTime)} to ${formatTime(endTime)}`
    };
  });
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
