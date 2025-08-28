import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Palette, Sparkles, Download, RefreshCw, Image as ImageIcon, AlertCircle } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Card, CardContent } from '../ui/Card'
import { Spinner } from '../ui/Spinner'
import { useAppStore } from '../../stores/useAppStore'
import { getGeminiService } from '../../lib/gemini'
import { downloadImage } from '../../lib/utils'
import type { GeneratedImage } from '../../types'

const examplePrompts = [
  "Ethereal mountain landscape at golden hour",
  "Cyberpunk city street with neon lights",
  "Abstract watercolor painting of emotions",
  "Vintage robot in a steampunk workshop",
  "Minimalist Japanese zen garden",
  "Dragon soaring through aurora borealis",
  "Art deco poster of the future",
  "Whimsical fairy tale forest scene"
]

const styles = [
  "Realistic", "Oil painting", "Watercolor", "Digital art", 
  "Anime style", "Sketch", "3D render", "Abstract"
]

export function ImageTool() {
  const [prompt, setPrompt] = useState('')
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { user, addToast } = useAppStore()

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || !user?.apiKey) return

    setIsLoading(true)
    setError('')
    setImages([])

    try {
      const gemini = getGeminiService(user.apiKey)
      const imageUrls = await gemini.generateImages(prompt, 4)
      
      const generatedImages: GeneratedImage[] = imageUrls.map((url, index) => ({
        url,
        prompt,
        index
      }))
      
      setImages(generatedImages)
      addToast({
        type: 'success',
        title: 'Images Generated',
        description: `Created ${imageUrls.length} images from your prompt`
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate images'
      setError(errorMessage)
      addToast({
        type: 'error',
        title: 'Generation Failed',
        description: errorMessage
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = (image: GeneratedImage) => {
    const filename = `alpha001-${image.prompt.slice(0, 30).replace(/[^a-zA-Z0-9]/g, '-')}-${image.index + 1}.jpg`
    downloadImage(image.url, filename)
    addToast({
      type: 'success',
      title: 'Downloaded',
      description: 'Image saved to your device'
    })
  }

  const addToPrompt = (text: string) => {
    setPrompt(prev => prev ? `${prev}, ${text}` : text)
  }

  return (
    <div className="h-full overflow-y-auto bg-gray-900">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mb-4">
            <Palette className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Image Generator</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Transform your imagination into stunning visuals using advanced AI
          </p>
        </motion.div>

        {/* Generation Form */}
        <Card glass className="mb-8">
          <CardContent className="p-6">
            <form onSubmit={handleGenerate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Describe what you want to create
                </label>
                <div className="relative">
                  <Input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A majestic dragon soaring through cloudy skies..."
                    className="pr-16"
                    disabled={isLoading}
                    leftIcon={<Sparkles className="w-5 h-5" />}
                  />
                  <Button
                    type="submit"
                    disabled={isLoading || !prompt.trim()}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10 px-4"
                  >
                    {isLoading ? <Spinner size="sm" /> : 'Generate'}
                  </Button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">Examples</label>
                  <div className="flex flex-wrap gap-1">
                    {examplePrompts.slice(0, 4).map((example, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        size="sm"
                        onClick={() => setPrompt(example)}
                        className="text-xs h-7"
                      >
                        {example.split(' ').slice(0, 2).join(' ')}...
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">Styles</label>
                  <div className="flex flex-wrap gap-1">
                    {styles.slice(0, 4).map((style) => (
                      <Button
                        key={style}
                        variant="ghost"
                        size="sm"
                        onClick={() => addToPrompt(style)}
                        className="text-xs h-7"
                      >
                        {style}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">Moods</label>
                  <div className="flex flex-wrap gap-1">
                    {['Dramatic', 'Serene', 'Mysterious', 'Vibrant'].map((mood) => (
                      <Button
                        key={mood}
                        variant="ghost"
                        size="sm"
                        onClick={() => addToPrompt(mood)}
                        className="text-xs h-7"
                      >
                        {mood}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">Quality</label>
                  <div className="flex flex-wrap gap-1">
                    {['4K', 'HDR', 'Highly detailed', 'Professional'].map((quality) => (
                      <Button
                        key={quality}
                        variant="ghost"
                        size="sm"
                        onClick={() => addToPrompt(quality)}
                        className="text-xs h-7"
                      >
                        {quality}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8"
            >
              <Card className="border-red-500 bg-red-500/10">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-red-400">Generation Failed</h3>
                      <p className="text-red-300">{error}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setError('')}
                      className="ml-auto"
                    >
                      Dismiss
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mb-8"
            >
              <Card glass className="p-8">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
                    <Spinner size="lg" className="text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Creating your images...
                  </h3>
                  <p className="text-gray-400">"{prompt}"</p>
                  
                  {/* Preview Grid Skeleton */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="aspect-square bg-gray-800 rounded-xl animate-pulse" />
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generated Images */}
        <AnimatePresence>
          {images.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">Generated Images</h2>
                  <p className="text-gray-400">"{prompt}"</p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => handleGenerate(new Event('submit') as any)}
                  disabled={isLoading}
                  className="gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {images.map((image, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card hover className="overflow-hidden group">
                      <div className="relative aspect-square">
                        <img
                          src={image.url}
                          alt={`Generated: ${image.prompt}`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleDownload(image)}
                              className="gap-2"
                            >
                              <Download className="w-4 h-4" />
                              Download
                            </Button>
                          </div>
                        </div>
                        
                        {/* Index Badge */}
                        <div className="absolute top-3 right-3 w-8 h-8 bg-black/70 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">
                            {index + 1}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!isLoading && images.length === 0 && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-800 rounded-full mb-6">
              <ImageIcon className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Ready to Create
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Describe your vision and watch as AI brings it to life in stunning detail
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
