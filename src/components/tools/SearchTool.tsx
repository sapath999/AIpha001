import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Globe, ExternalLink, AlertCircle, Clock, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Spinner } from '../ui/Spinner'
import { useAppStore } from '../../stores/useAppStore'
import { getGeminiService } from '../../lib/gemini'
import type { SearchResult } from '../../types'

const searchExamples = [
  "Latest developments in AI technology",
  "Current weather conditions worldwide",
  "Recent scientific breakthroughs",
  "Today's market trends and analysis",
  "Latest news in renewable energy",
  "Space exploration recent missions"
]

export function SearchTool() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<SearchResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { user, addToast } = useAppStore()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || !user?.apiKey) return

    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const gemini = getGeminiService(user.apiKey)
      const searchResult = await gemini.searchWithAI(query)
      setResult(searchResult)
      addToast({
        type: 'success',
        title: 'Search Complete',
        description: 'Found relevant information from the web'
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search the web'
      setError(errorMessage)
      addToast({
        type: 'error',
        title: 'Search Failed',
        description: errorMessage
      })
    } finally {
      setIsLoading(false)
    }
  }

  const resetSearch = () => {
    setQuery('')
    setResult(null)
    setError('')
  }

  const sources = result?.groundingMetadata?.groundingChunks?.map(chunk => chunk.web).filter(web => web?.uri) || []

  return (
    <div className="h-full overflow-y-auto bg-gray-900">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mb-4">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Web Search</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Get real-time information and insights from across the web
          </p>
        </motion.div>

        {/* Search Form */}
        <Card glass className="mb-8">
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="relative">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask about current events, trends, or any topic requiring up-to-date information..."
                  className="pr-16"
                  disabled={isLoading}
                  leftIcon={<Globe className="w-5 h-5" />}
                />
                <Button
                  type="submit"
                  disabled={isLoading || !query.trim()}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10 px-4"
                >
                  {isLoading ? <Spinner size="sm" /> : 'Search'}
                </Button>
              </div>

              {/* Quick Examples */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Popular Searches
                </label>
                <div className="flex flex-wrap gap-2">
                  {searchExamples.map((example) => (
                    <Button
                      key={example}
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuery(example)}
                      className="text-sm"
                    >
                      {example}
                    </Button>
                  ))}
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
                      <h3 className="font-semibold text-red-400">Search Failed</h3>
                      <p className="text-red-300">{error}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setError('')}
                      className="ml-auto"
                    >
                      <X className="w-4 h-4" />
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
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mb-4">
                    <Spinner size="lg" className="text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Searching the web...
                  </h3>
                  <p className="text-gray-400">"{query}"</p>
                  
                  <div className="mt-6 space-y-2">
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-500">
                      Gathering information from multiple sources...
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="space-y-6"
            >
              {/* Main Result */}
              <Card glass>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl text-white mb-2">
                        Search Results
                      </CardTitle>
                      <div className="flex items-center gap-2 text-blue-400">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">Updated: {result.timestamp}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={resetSearch}
                      className="gap-2"
                    >
                      <Search className="w-4 h-4" />
                      New Search
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {result.text}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Sources */}
              {sources.length > 0 && (
                <Card glass>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <ExternalLink className="w-5 h-5 text-blue-400" />
                      Sources ({sources.length})
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sources.map((source, index) => (
                        source?.uri && (
                          <motion.a
                            key={index}
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group block"
                          >
                            <Card hover className="h-full transition-all duration-200 hover:border-blue-500/50">
                              <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600 transition-colors">
                                    <Globe className="w-5 h-5 text-gray-400 group-hover:text-white" />
                                  </div>
                                  
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-white group-hover:text-blue-400 transition-colors truncate">
                                      {source.title || new URL(source.uri).hostname}
                                    </h4>
                                    <p className="text-sm text-gray-400 mt-1 truncate">
                                      {source.uri}
                                    </p>
                                  </div>
                                  
                                  <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                                </div>
                              </CardContent>
                            </Card>
                          </motion.a>
                        )
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Query Badge */}
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/50 rounded-full text-sm text-gray-400">
                  <Search className="w-4 h-4" />
                  <span>"{query}"</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!isLoading && !result && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-800 rounded-full mb-6">
              <Globe className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Ready to Search
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Ask questions about current events, trends, or any topic that requires up-to-date information
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
