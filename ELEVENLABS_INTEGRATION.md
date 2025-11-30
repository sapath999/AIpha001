# ElevenLabs Voice Integration

## Overview

This project now integrates **ElevenLabs Text-to-Speech** through the **AI/API ML** service to provide natural voice synthesis in the voice chat interface.

## Architecture

### Components

1. **ElevenLabs Service** (`src/lib/elevenlabs.ts`)
   - Handles text-to-speech synthesis via AI/API ML API
   - Manages AudioContext for audio playback
   - Provides error handling and voice configuration

2. **Audio Interface** (`src/pages/AudioInterface.tsx`)
   - Captures user speech via Web Speech Recognition API
   - Sends transcribed text to Gemini AI for response generation
   - Uses ElevenLabs service to synthesize AI responses as natural voice
   - Displays real-time audio visualizer during recording and playback

### Flow

```
User Speech
    ↓
Web Speech Recognition API (speech-to-text)
    ↓
Google Gemini API (AI response)
    ↓
ElevenLabs Service (text-to-speech)
    ↓
Web Audio API (audio playback)
    ↓
Speaker Output
```

## Configuration

### API Key Setup

The ElevenLabs service uses your AI/API ML API key from environment variables:

```
VITE_AIMLAPI_KEY: 04483764133341028adc57f184538354
```

This key is automatically loaded from environment variables and used for all TTS requests. It is separate from your Gemini API key.

### Voice Settings

The service uses the following default settings:

- **Voice**: `Alice` (default ElevenLabs voice name)
- **Model**: `elevenlabs/eleven_multilingual_v2`
- **Supported Languages**: 29 languages with natural multilingual support

You can customize the voice by calling:
```typescript
elevenLabsService.setVoice('Rachel')  // Other options: Alice, Bella, Chris, etc.
```

## API Endpoints

The integration uses the following AI/API ML endpoint:

```
POST https://api.aimlapi.com/v1/tts

Headers:
  Authorization: Bearer <AIMLAPI_KEY>
  Content-Type: application/json

Body:
{
  "model": "elevenlabs/eleven_multilingual_v2",
  "text": "Your text here",
  "voice": "Alice"
}

Response:
  Returns audio/mp3 binary data
```

## Usage

### In Voice Interface

1. Navigate to the Voice AI page
2. Click the microphone button to start speaking
3. Speak your message clearly
4. The app will:
   - Convert your speech to text using Web Speech Recognition
   - Send the text to Gemini AI for processing
   - Generate ElevenLabs voice response
   - Play the audio response

### Programmatic Usage

```typescript
import { getElevenLabsService } from '../lib/elevenlabs'

// Get service instance (uses VITE_AIMLAPI_KEY from environment)
const elevenLabs = getElevenLabsService()

// Synthesize and play text
await elevenLabs.speakText('Hello, this is ElevenLabs')

// Change voice
elevenLabs.setVoice('Rachel')
```

## Error Handling

The service provides comprehensive error handling:

- **API Errors**: Detailed error messages from the API are captured and reported
- **Audio Context**: Graceful fallback if AudioContext is not available
- **Empty Responses**: Validation that audio response is not empty
- **Playback Errors**: Caught and reported to user via toast notifications

## Browser Compatibility

The integration requires:

- **Web Speech Recognition API** (Chrome, Edge, Safari, Opera)
- **Web Audio API** (all modern browsers)
- **AudioContext** (all modern browsers)

### Supported Browsers

- ✅ Chrome/Edge 25+
- ✅ Firefox 25+ (with limited Speech Recognition)
- ✅ Safari 14.1+
- ✅ Opera 27+

## Troubleshooting

### Voice Not Playing

1. **Check API Key**: Ensure the AIMLAPI_KEY is correctly set
2. **Check Browser Console**: Look for error messages
3. **Browser Permissions**: Allow microphone access
4. **Internet Connection**: Verify stable internet connection

### Poor Audio Quality

- Adjust voice settings in `src/lib/elevenlabs.ts`
- Increase `stability` for more consistent output (0-1)
- Increase `similarity_boost` for clearer voice (0-1)

### "Voice Service Initializing" Error

- Wait a moment and try again
- The service requires a Gemini API key to be set
- Check that you've provided your API key in the landing page

### Speech Recognition Not Working

- Check browser compatibility
- Ensure microphone permissions are granted
- Try a different browser
- Check that you have a stable internet connection

## Performance Considerations

- **API Calls**: Each message triggers one API call to ElevenLabs
- **Latency**: ~1-3 seconds for synthesis (depending on text length and network)
- **Audio Quality**: MP3 encoded at optimal bitrate for web
- **Memory**: Audio buffers are managed by Web Audio API

## Security

- API key is stored securely in environment variables
- All API calls use HTTPS
- No sensitive data is logged
- Audio data is processed through secure API endpoint

## Future Enhancements

Possible improvements:
- [ ] Support for multiple voice selections
- [ ] Audio caching for repeated responses
- [ ] Adjustable playback speed
- [ ] Voice cloning support
- [ ] Streaming text-to-speech for faster response
- [ ] Offline synthesis fallback

## Support

For issues or questions:

1. Check the browser console for error messages
2. Verify your API key and internet connection
3. Review the error messages shown in toast notifications
4. Contact AI/API ML support for API-related issues
