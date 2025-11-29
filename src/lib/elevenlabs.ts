export class ElevenLabsService {
  private apiKey: string
  private voiceId: string = 'EXAVITQu4vr4xnSDxMaL' // Default ElevenLabs voice ID

  constructor(apiKey: string, voiceId?: string) {
    this.apiKey = apiKey
    if (voiceId) {
      this.voiceId = voiceId
    }
  }

  async synthesizeAudio(text: string): Promise<ArrayBuffer> {
    if (!text.trim()) {
      throw new Error('Text cannot be empty')
    }

    try {
      const response = await fetch(
        `https://api.aimlapi.com/elevenlabs/text-to-speech`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: text,
            voice_id: this.voiceId,
            model_id: 'eleven_monolingual_v1',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
            },
          }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(
          `ElevenLabs API error: ${response.status} ${response.statusText}. ${
            errorData?.error?.message || ''
          }`
        )
      }

      return await response.arrayBuffer()
    } catch (error) {
      console.error('ElevenLabs synthesis error:', error)
      throw error
    }
  }

  async speakText(text: string): Promise<void> {
    try {
      const audioBuffer = await this.synthesizeAudio(text)
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const audioData = await audioContext.decodeAudioData(audioBuffer)
      
      const source = audioContext.createBufferSource()
      source.buffer = audioData
      source.connect(audioContext.destination)
      source.start(0)

      return new Promise((resolve) => {
        source.onended = () => resolve()
      })
    } catch (error) {
      console.error('Audio playback error:', error)
      throw error
    }
  }

  setVoiceId(voiceId: string) {
    this.voiceId = voiceId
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
