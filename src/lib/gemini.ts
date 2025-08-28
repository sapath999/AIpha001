import { GoogleGenAI } from '@google/genai'
import type { Recipe, SearchResult } from '../types'

export class GeminiService {
  private ai: GoogleGenAI
  private chatInstances = new Map<string, any>()

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey })
  }

  // Chat functionality
  createChat(chatId: string = 'default') {
    const chat = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'You are a helpful and creative assistant. Be concise unless asked for details.',
      },
    })
    this.chatInstances.set(chatId, chat)
    return chat
  }

  getChat(chatId: string = 'default') {
    return this.chatInstances.get(chatId)
  }

  async sendMessage(message: string, chatId: string = 'default') {
    let chat = this.getChat(chatId)
    if (!chat) {
      chat = this.createChat(chatId)
    }
    
    return chat.sendMessage({ message })
  }

  async sendMessageStream(message: string, chatId: string = 'default') {
    let chat = this.getChat(chatId)
    if (!chat) {
      chat = this.createChat(chatId)
    }
    
    return chat.sendMessageStream({ message })
  }

  // Image generation
  async generateImages(prompt: string, count: number = 4): Promise<string[]> {
    try {
      const response = await this.ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: prompt,
        config: {
          numberOfImages: count,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      })
      
      return response.generatedImages?.map(img =>
        `data:image/jpeg;base64,${img.image?.imageBytes}`
      ) || []
    } catch (error) {
      console.error('Image generation error:', error)
      throw new Error('Failed to generate images. Please try a different prompt.')
    }
  }

  // Recipe generation
  async generateRecipe(prompt: string): Promise<Recipe> {
    const recipeSchema = {
      type: "OBJECT" as const,
      properties: {
        recipeName: { type: "STRING" as const, description: 'The name of the recipe.' },
        description: { type: "STRING" as const, description: 'A short, enticing description of the dish.' },
        prepTime: { type: "STRING" as const, description: 'Preparation time, e.g., "15 minutes".' },
        cookTime: { type: "STRING" as const, description: 'Cooking time, e.g., "30 minutes".' },
        servings: { type: "STRING" as const, description: 'Number of servings, e.g., "4 servings".' },
        cuisine: { type: "STRING" as const, description: 'The cuisine type, e.g., "Italian", "Chinese".' },
        ingredients: {
          type: "ARRAY" as const,
          items: { type: "STRING" as const },
          description: 'A list of ingredients with quantities.'
        },
        instructions: {
          type: "ARRAY" as const,
          items: { type: "STRING" as const },
          description: 'A list of step-by-step cooking instructions.'
        },
        notes: { type: "STRING" as const, description: 'Additional cooking tips or notes.' }
      },
      required: ['recipeName', 'ingredients', 'instructions'],
    }

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate a detailed recipe for: ${prompt}. Return ONLY valid JSON matching the schema.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: recipeSchema as any,
        },
      })
      
      let jsonText = response.text?.trim() || ''
      
      // Clean up potential markdown formatting
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.slice(7, -3).trim()
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.slice(3, -3).trim()
      }
      
      return JSON.parse(jsonText)
    } catch (error) {
      console.error('Recipe generation error:', error)
      throw new Error('Failed to generate recipe. Please try a different dish.')
    }
  }

  // Web search with Gemini
  async searchWithAI(query: string): Promise<SearchResult> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: query,
        config: {
          tools: [{ googleSearch: {} }],
        },
      })

      const text = response.text || ''
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata

      return {
        text,
        groundingMetadata: groundingMetadata as any,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    } catch (error) {
      console.error('Web search error:', error)
      throw new Error('Failed to search the web. Please try again.')
    }
  }

  // Cleanup
  clearChat(chatId: string = 'default') {
    this.chatInstances.delete(chatId)
  }

  clearAllChats() {
    this.chatInstances.clear()
  }
}

// Global instance management
let geminiInstance: GeminiService | null = null

export function getGeminiService(apiKey?: string): GeminiService {
  if (!geminiInstance && apiKey) {
    geminiInstance = new GeminiService(apiKey)
  }
  
  if (!geminiInstance) {
    throw new Error('Gemini service not initialized. Please provide an API key.')
  }
  
  return geminiInstance
}

export function resetGeminiService() {
  geminiInstance = null
}
