# API Integration Guide

This project now supports two AI providers for intelligent video clip generation:

## Supported AI Providers

### 1. Google Gemini AI
- **Model**: Gemini 1.5 Flash
- **Key**: `AIzaSyD-cKfQGAvkRdiMld9y-IushYdQqix5rzY`
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`

### 2. z.ai API
- **Key**: `cece57d92ab3471b8fa18a0b02c22c4a.oU8hBOrt4NoxF806`
- **Endpoint**: `https://api.z.ai/v1/generate`

## How It Works

### API Flow

1. **User Configuration**: User selects video URL, time range, clip length, caption style, video layout, and number of clips
2. **Provider Selection**: User chooses between Gemini or z.ai
3. **API Request**: Frontend sends POST request to `/api/generate` with all configuration
4. **AI Processing**: The selected AI provider analyzes the video and generates optimal clip segments
5. **Response**: Returns structured clip data with timestamps and titles

### API Endpoint

**POST** `/api/generate`

**Request Body**:
```json
{
  "youtubeUrl": "https://www.youtube.com/watch?v=...",
  "timeRange": { "start": 0, "end": 724 },
  "clipLength": "30~60s",
  "captionStyle": 1,
  "videoLayout": "fill",
  "clipCount": 5,
  "provider": "gemini"
}
```

**Response**:
```json
{
  "success": true,
  "provider": "gemini",
  "clips": [
    {
      "id": 1,
      "startTime": 0,
      "endTime": 45,
      "title": "Clip 1 - Highlight Moment",
      "description": "Engaging segment from 00:00 to 00:45"
    }
  ],
  "metadata": {
    "generatedWith": "Gemini AI",
    "totalDuration": 724
  }
}
```

## Configuration

### Environment Variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=AIzaSyD-cKfQGAvkRdiMld9y-IushYdQqix5rzY
ZAI_API_KEY=cece57d92ab3471b8fa18a0b02c22c4a.oU8hBOrt4NoxF806
```

### API Key Alternatives

Additional z.ai API keys available (if the primary key fails):
1. `f7dd3ddf894b4d7d8640c9a00efae995.oZTnkp0bSoOzwEKv`
2. `e36b504a3a93449c929a68f5adacff90.6DwX8FFbrHUedHRA`
3. `0a058dd9f03a49de80319f258787979b.LJFgTRQYenWtsT6m`
4. `4315eb5e1ee34166acf765ced85561a8.3moOuuwVei3tBZwl`
5. `8a9ef60382614d73a830dc11a2f93804.IL1TJpTljvR3xxgl`
6. `7ba11758b34f42cbbc7dcc730b4f510f.sM9zrC6Z8nhF8LLP`
7. `4fe89754a9c14df8a43a331ba75ddc37.aq631uJWcivj1lXY`
8. `b8871c4623794ac7bb0d1801ef09a4a8.Lgy1zNwkA9D8LisR`
9. `59215f2daf2c4c29992eb077b2d37d98.Ntb5JenGbkiiPn11`

## Implementation Details

### Frontend (`app/page.tsx`)
- State management for configuration
- API client integration
- Real-time error handling
- Dynamic clip display

### API Route (`app/api/generate/route.ts`)
- Request validation
- Provider selection logic
- Error handling with fallback to mock generation
- Response formatting

### API Client (`lib/api-client.ts`)
- TypeScript interfaces for type safety
- Fetch wrapper with error handling
- Time formatting utilities

## Fallback Behavior

If an API provider fails:
1. Error is logged to console
2. User sees error message in UI
3. Application falls back to mock generation
4. Mock clips are generated based on configuration

## Future Enhancements

- [ ] Add retry logic for failed API calls
- [ ] Implement API key rotation for z.ai
- [ ] Add rate limiting handling
- [ ] Cache generated clips
- [ ] Support more AI providers
- [ ] Add video analysis preview
- [ ] Implement clip download functionality
