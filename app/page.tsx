'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Info, Maximize2, Minimize2, Square as SquareIcon, Youtube, Loader2, CheckCircle2, Settings2 } from 'lucide-react';
import Image from 'next/image';
import { generateClips, formatTime, type Clip } from '@/lib/api-client';

export default function ClipConfigurationDashboard() {
  // State management
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [totalDuration, setTotalDuration] = useState(724); // Default 12:04
  const [timeRange, setTimeRange] = useState({ start: 0, end: 724 });
  const [clipLength, setClipLength] = useState('30~60s');
  const [captionStyle, setCaptionStyle] = useState(0); // 0: No captions, 1: Style 1, 2: Style 2
  const [videoLayout, setVideoLayout] = useState('fill');
  const [clipCount, setClipCount] = useState(5);
  const [apiProvider, setApiProvider] = useState<'gemini' | 'zai'>('gemini');
  const [generatedClips, setGeneratedClips] = useState<Clip[]>([]);
  const [error, setError] = useState<string | null>(null);

  const maxClips = 12;
  const minClips = 5;

  const getYoutubeVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYoutubeVideoId(youtubeUrl);

  const handleUrlChange = (url: string) => {
    setYoutubeUrl(url);
    // Simulate fetching video info
    const videoIdMatch = getYoutubeVideoId(url);
    if (videoIdMatch) {
      // For demo purposes, we'll just set a random duration between 300 and 1200 seconds
      const randomDuration = Math.floor(Math.random() * (1200 - 300 + 1)) + 300;
      setTotalDuration(randomDuration);
      setTimeRange({ start: 0, end: randomDuration });
      setIsFinished(false);
    }
  };

  const handleGenerateClips = async () => {
    if (!youtubeUrl) {
      setError('Please enter a YouTube URL first');
      return;
    }
    
    setError(null);
    setIsProcessing(true);
    setIsFinished(false);

    try {
      const result = await generateClips({
        youtubeUrl,
        timeRange,
        clipLength,
        captionStyle,
        videoLayout,
        clipCount,
        provider: apiProvider
      });

      setGeneratedClips(result.clips);
      setIsFinished(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate clips');
      console.error('Generation error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const captionStyles = [
    { name: 'No captions', preview: null },
    { name: 'Style 1', preview: 'BOLD & CENTERED' },
    { name: 'Style 2', preview: 'Elegant Script' }
  ];

  const videoLayouts = [
    {
      id: 'fill',
      name: 'Fill',
      description: 'Fills the entire vertical canvas with the video. Video will be cropped to fit.',
      Icon: Maximize2
    },
    {
      id: 'fit',
      name: 'Fit',
      description: 'Fits the video inside the canvas without cropping.',
      Icon: Minimize2
    },
    {
      id: 'square',
      name: 'Square',
      description: '1:1 Aspect ratio.',
      Icon: SquareIcon
    }
  ];

  const handleTimeRangeChange = (value: number, type: 'start' | 'end') => {
    if (type === 'start') {
      setTimeRange({ ...timeRange, start: Math.min(value, timeRange.end - 1) });
    } else {
      setTimeRange({ ...timeRange, end: Math.max(value, timeRange.start + 1) });
    }
  };

  const processingDuration = timeRange.end - timeRange.start;

  return (
    <div className="min-h-screen bg-black text-white font-sans p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
            Clip Configuration
          </h1>
          <p className="text-gray-400">Configure your video processing preferences</p>
        </header>

        {/* YouTube URL Input */}
        <section className="mb-10 bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
          <div className="flex items-center gap-3 mb-4">
            <Youtube className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-semibold">YouTube Video URL</h2>
          </div>
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
              {youtubeUrl && (
                <div className="mt-4 p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
                  <p className="text-sm text-gray-400 flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    Video detected and ready for clipping
                  </p>
                  <p className="text-sm text-gray-400">
                    Duration: {formatTime(totalDuration)}
                  </p>
                </div>
              )}
            </div>
            {videoId && (
              <div className="md:w-64 aspect-video rounded-xl overflow-hidden border border-zinc-700 bg-zinc-800 relative">
                <Image
                  src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                  alt="Video thumbnail"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </section>

        {/* API Provider Selection */}
        <section className="mb-10 bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
          <div className="flex items-center gap-3 mb-4">
            <Settings2 className="w-6 h-6 text-purple-500" />
            <h2 className="text-xl font-semibold">AI Provider</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {['gemini', 'zai'].map((provider) => (
              <button
                key={provider}
                onClick={() => setApiProvider(provider as 'gemini' | 'zai')}
                className={`px-6 py-3 rounded-xl font-medium transition-all capitalize ${
                  apiProvider === provider
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/50'
                    : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 border border-zinc-700'
                }`}
              >
                {provider === 'gemini' ? 'Google Gemini' : 'z.ai'}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-gray-400">
            {apiProvider === 'gemini' 
              ? 'Using Google Gemini AI for intelligent clip generation with context-aware segmentation' 
              : 'Using z.ai API for advanced video analysis and clip generation'}
          </p>
        </section>

        {/* Error Display */}
        {error && (
          <section className="mb-10 bg-red-900/30 rounded-2xl p-6 border border-red-500/30">
            <div className="flex items-center gap-2 text-red-400 mb-2">
              <Settings2 className="w-5 h-5" />
              <h3 className="font-semibold">Error</h3>
            </div>
            <p className="text-sm text-red-300">{error}</p>
          </section>
        )}

        {/* Main Configuration */}
        <div className="space-y-10">
          {/* Processing Timeframe */}
          <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-xl font-semibold">Processing Timeframe</h2>
              <div className="group relative">
                <Info className="w-5 h-5 text-gray-400 cursor-help" />
                <div className="invisible group-hover:visible absolute left-0 top-8 bg-zinc-800 text-sm rounded-lg p-3 w-64 z-10 border border-zinc-700">
                  Select the portion of your video you want to process into clips
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Start: {formatTime(timeRange.start)}</span>
                <span>End: {formatTime(timeRange.end)}</span>
              </div>

              {/* Dual Range Slider */}
              <div className="relative h-2 bg-zinc-800 rounded-full">
                {/* Active range highlight */}
                <div
                  className="absolute h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                  style={{
                    left: `${(timeRange.start / totalDuration) * 100}%`,
                    width: `${((timeRange.end - timeRange.start) / totalDuration) * 100}%`
                  }}
                />

                {/* Start thumb */}
                <input
                  type="range"
                  min="0"
                  max={totalDuration}
                  value={timeRange.start}
                  onChange={(e) => handleTimeRangeChange(Number(e.target.value), 'start')}
                  className="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:shadow-lg [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-purple-500 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:shadow-lg"
                />

                {/* End thumb */}
                <input
                  type="range"
                  min="0"
                  max={totalDuration}
                  value={timeRange.end}
                  onChange={(e) => handleTimeRangeChange(Number(e.target.value), 'end')}
                  className="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:shadow-lg [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-500 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:shadow-lg"
                />
              </div>

              <div className="flex justify-between text-xs text-gray-500">
                <span>00:00</span>
                <span>{formatTime(totalDuration)}</span>
              </div>
            </div>
          </section>

          {/* Preferred Clip Length */}
          <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-xl font-semibold">Preferred Clip Length</h2>
              <div className="group relative">
                <Info className="w-5 h-5 text-gray-400 cursor-help" />
                <div className="invisible group-hover:visible absolute left-0 top-8 bg-zinc-800 text-sm rounded-lg p-3 w-64 z-10 border border-zinc-700">
                  Choose the desired length range for each generated clip
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {['<30s', '30~60s', '60~90s'].map((length) => (
                <button
                  key={length}
                  onClick={() => setClipLength(length)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all ${
                    clipLength === length
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/50'
                      : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 border border-zinc-700'
                  }`}
                >
                  {length}
                </button>
              ))}
            </div>
          </section>

          {/* Select Caption Style */}
          <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-xl font-semibold mb-6">Select Caption Style</h2>

            <div className="relative">
              <div className="flex items-center gap-4">
                {/* Previous Button */}
                <button
                  onClick={() => setCaptionStyle((prev) => (prev > 0 ? prev - 1 : captionStyles.length - 1))}
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors border border-zinc-700"
                  aria-label="Previous style"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Caption Preview */}
                <div className="flex-1 bg-zinc-800 rounded-xl p-8 border border-zinc-700 min-h-[150px] flex items-center justify-center">
                  {captionStyles[captionStyle].preview ? (
                    <div className="text-center">
                      <p
                        className={`text-2xl ${
                          captionStyle === 1
                            ? 'font-bold uppercase tracking-wider'
                            : 'font-serif italic text-3xl'
                        }`}
                        style={
                          captionStyle === 1
                            ? { textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }
                            : { textShadow: '1px 1px 3px rgba(0,0,0,0.6)' }
                        }
                      >
                        {captionStyles[captionStyle].preview}
                      </p>
                      <p className="text-sm text-gray-400 mt-4">{captionStyles[captionStyle].name}</p>
                    </div>
                  ) : (
                    <div className="text-center text-gray-400">
                      <p className="text-xl font-medium">No Captions</p>
                      <p className="text-sm mt-2">Videos will be generated without text overlays</p>
                    </div>
                  )}
                </div>

                {/* Next Button */}
                <button
                  onClick={() => setCaptionStyle((prev) => (prev < captionStyles.length - 1 ? prev + 1 : 0))}
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors border border-zinc-700"
                  aria-label="Next style"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Indicators */}
              <div className="flex justify-center gap-2 mt-4">
                {captionStyles.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCaptionStyle(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === captionStyle ? 'bg-purple-500 w-8' : 'bg-zinc-700'
                    }`}
                    aria-label={`Go to style ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Select Video Layout */}
          <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-xl font-semibold mb-6">Select Video Layout</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {videoLayouts.map((layout) => {
                const LayoutIcon = layout.Icon;
                return (
                  <button
                    key={layout.id}
                    onClick={() => setVideoLayout(layout.id)}
                    className={`text-left p-6 rounded-xl transition-all border-2 ${
                      videoLayout === layout.id
                        ? 'bg-gradient-to-br from-purple-900/50 to-blue-900/50 border-purple-500 shadow-lg shadow-purple-500/20'
                        : 'bg-zinc-800 border-zinc-700 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <LayoutIcon className="w-8 h-8 text-purple-400" />
                      <h3 className="text-lg font-semibold">{layout.name}</h3>
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed">{layout.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Clip Count Control */}
          <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-xl font-semibold mb-6">How Many Clips You Want</h2>

            <div className="space-y-6">
              {/* Big Counter Display */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center gap-4 bg-zinc-800 rounded-2xl px-12 py-6 border border-zinc-700">
                  <button
                    onClick={() => setClipCount(Math.max(minClips, clipCount - 1))}
                    disabled={clipCount <= minClips}
                    className="w-12 h-12 rounded-full bg-zinc-700 hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-2xl font-bold transition-colors"
                  >
                    -
                  </button>
                  <span className="text-6xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
                    {clipCount}
                  </span>
                  <span className="text-4xl text-gray-500 font-light">/ {maxClips}</span>
                  <button
                    onClick={() => setClipCount(Math.min(maxClips, clipCount + 1))}
                    disabled={clipCount >= maxClips}
                    className="w-12 h-12 rounded-full bg-zinc-700 hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-2xl font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Slider */}
              <div className="space-y-2">
                <input
                  type="range"
                  min={minClips}
                  max={maxClips}
                  value={clipCount}
                  onChange={(e) => setClipCount(Number(e.target.value))}
                  className="w-full h-2 appearance-none bg-zinc-800 rounded-full [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-purple-500 [&::-webkit-slider-thumb]:to-blue-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-purple-500/50 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-gradient-to-r [&::-moz-range-thumb]:from-purple-500 [&::-moz-range-thumb]:to-blue-500 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:shadow-purple-500/50 [&::-moz-range-thumb]:border-0"
                  style={{
                    background: `linear-gradient(to right, rgb(168 85 247) 0%, rgb(59 130 246) ${
                      ((clipCount - minClips) / (maxClips - minClips)) * 100
                    }%, rgb(39 39 42) ${((clipCount - minClips) / (maxClips - minClips)) * 100}%, rgb(39 39 42) 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Min: {minClips}</span>
                  <span>Max: {maxClips}</span>
                </div>
              </div>

              {/* Context Info */}
              <div className="text-center text-sm text-gray-400">
                <p>
                  {Math.floor(totalDuration / 60)}min video • Min: {minClips} • Max: {maxClips} clips
                </p>
              </div>
            </div>
          </section>

          {/* Status Bar & Action Button */}
          <section className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-2xl p-6 border border-purple-500/30">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left">
                <p className="text-sm text-gray-400 mb-1">Processing Status</p>
                <p className="text-lg font-semibold">
                  {isFinished ? 'Clipping Complete!' : isProcessing ? 'Processing...' : `Ready to process ${formatTime(processingDuration)}`} • {clipCount} clips requested
                </p>
              </div>
              <button
                onClick={handleGenerateClips}
                disabled={isProcessing || !youtubeUrl}
                className={`px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl font-semibold text-lg shadow-lg shadow-purple-500/50 transition-all hover:shadow-xl hover:shadow-purple-500/60 hover:scale-105 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : isFinished ? (
                  'Regenerate Clips'
                ) : (
                  'Generate Clips'
                )}
              </button>
            </div>
          </section>

          {/* Results Section */}
          {isFinished && generatedClips.length > 0 && (
            <section className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
                Generated Clips
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {generatedClips.map((clip) => (
                  <div key={clip.id} className="bg-zinc-800 rounded-xl overflow-hidden border border-zinc-700 hover:border-purple-500/50 transition-colors group">
                    <div className="aspect-video bg-zinc-700 relative">
                      {videoId ? (
                        <Image
                          src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                          alt={clip.title}
                          fill
                          unoptimized
                          className="object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Youtube className="w-8 h-8 text-zinc-600 group-hover:text-red-500 transition-colors" />
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center">
                        <div className="bg-black/80 px-2 py-1 rounded text-xs font-mono z-10">
                          {formatTime(clip.startTime)} - {formatTime(clip.endTime)}
                        </div>
                        <div className="bg-black/80 px-2 py-1 rounded text-xs font-mono z-10">
                          {clip.endTime - clip.startTime}s
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium mb-1 truncate">{clip.title}</h3>
                      {clip.description && (
                        <p className="text-xs text-gray-400 mb-3 line-clamp-2">{clip.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mb-3 capitalize">
                        Layout: {videoLayout} • Style: {captionStyles[captionStyle].name}
                      </p>
                      <button className="w-full py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-sm font-medium transition-colors">
                        Download Clip
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
