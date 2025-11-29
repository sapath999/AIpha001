export class ElevenLabsService {
  private apiKey: string
  private voice: string = 'Alice' // Default ElevenLabs voice name
  private audioContext: AudioContext | null = null

  constructor(voice?: string) {
    const apiKey = import.meta.env.VITE_AIMLAPI_KEY
    if (!apiKey) {
      throw new Error('VITE_AIMLAPI_KEY environment variable is not set')
    }
    this.apiKey = apiKey
    if (voice) {
      this.voice = voice
    }
    this.initAudioContext()
  }

  private initAudioContext() {
    if (!this.audioContext) {
      try {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch (err) {
        console.warn('AudioContext initialization failed:', err)
      }
    }
  }

  async synthesizeAudio(text: string): Promise<ArrayBuffer> {
    if (!text.trim()) {
      throw new Error('Text cannot be empty')
    }

    try {
      const response = await fetch(
        'https://api.aimlapi.com/v1/tts',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'elevenlabs/eleven_multilingual_v2',
            text: text,
            voice: this.voice,
          }),
        }
      )

      if (!response.ok) {
        let errorMessage = `ElevenLabs API error: ${response.status} ${response.statusText}`
        try {
          const errorData = await response.json()
          if (errorData?.error?.message) {
            errorMessage += ` - ${errorData.error.message}`
          } else if (errorData?.detail) {
            errorMessage += ` - ${errorData.detail}`
          }
        } catch (_) {
          // Ignore JSON parse errors
        }
        throw new Error(errorMessage)
      }

      const data = await response.arrayBuffer()
      if (data.byteLength === 0) {
        throw new Error('Received empty audio response from ElevenLabs')
      }
      return data
    } catch (error) {
      console.error('ElevenLabs synthesis error:', error)
      throw error
    }
  }

  async speakText(text: string): Promise<void> {
    if (!this.audioContext) {
      this.initAudioContext()
    }

    if (!this.audioContext) {
      throw new Error('AudioContext not available')
    }

    try {
      const audioBuffer = await this.synthesizeAudio(text)
      const audioData = await this.audioContext.decodeAudioData(audioBuffer.slice(0))

      const source = this.audioContext.createBufferSource()
      source.buffer = audioData
      source.connect(this.audioContext.destination)
      source.start(0)

      return new Promise((resolve) => {
        source.onended = () => resolve()
      })
    } catch (error) {
      console.error('Audio playback error:', error)
      throw error
    }
  }

  setVoice(voice: string) {
    this.voice = voice
  }
}

let elevenLabsInstance: ElevenLabsService | null = null

export function getElevenLabsService(apiKey?: string): ElevenLabsService {
  if (!elevenLabsInstance && apiKey) {
    elevenLabsInstance = new ElevenLabsService(apiKey)
  }

  if (!elevenLabsInstance) {
    throw new Error('ElevenLabs service not initialized. Please provide an API key.')
  }

  return elevenLabsInstance
}

export function resetElevenLabsService() {
  elevenLabsInstance = null
}
