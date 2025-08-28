export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

export interface Recipe {
  recipeName: string
  description?: string
  prepTime?: string
  cookTime?: string
  servings?: string
  ingredients: string[]
  instructions: string[]
  cuisine?: string
  imageUrl?: string
  notes?: string
}

export interface SearchResult {
  text: string
  groundingMetadata?: {
    groundingChunks?: Array<{
      web?: {
        uri: string
        title?: string
      }
    }>
  }
  timestamp: string
}

export interface GeneratedImage {
  url: string
  prompt: string
  index: number
}

export type Tool = 'chat' | 'image' | 'recipe' | 'search'

export interface User {
  name: string
  apiKey: string
}

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  description?: string
  duration?: number
}
