import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChefHat, Clock, Users, Globe, Search, BookOpen, AlertCircle, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Spinner } from '../ui/Spinner'
import { useAppStore } from '../../stores/useAppStore'
import { getGeminiService } from '../../lib/gemini'
import type { Recipe } from '../../types'

const cuisineExamples = [
  "Italian Pasta", "Japanese Ramen", "Indian Curry", "Mexican Tacos",
  "French Pastry", "Thai Pad Thai", "Chinese Dumplings", "Greek Moussaka",
  "American BBQ", "Korean Bibimbap", "Moroccan Tagine", "Spanish Paella"
]

const dietaryOptions = [
  "Vegetarian", "Vegan", "Gluten-free", "Keto",
  "Low-carb", "High-protein", "Dairy-free", "Paleo"
]

export function RecipeTool() {
  const [query, setQuery] = useState('')
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { user, addToast } = useAppStore()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || !user?.apiKey) return

    setIsLoading(true)
    setError('')
    setRecipe(null)

    try {
      const gemini = getGeminiService(user.apiKey)
      const generatedRecipe = await gemini.generateRecipe(query)
      setRecipe(generatedRecipe)
      addToast({
        type: 'success',
        title: 'Recipe Found',
        description: `Generated recipe for ${generatedRecipe.recipeName}`
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate recipe'
      setError(errorMessage)
      addToast({
        type: 'error',
        title: 'Recipe Search Failed',
        description: errorMessage
      })
    } finally {
      setIsLoading(false)
    }
  }

  const resetSearch = () => {
    setQuery('')
    setRecipe(null)
    setError('')
  }

  return (
    <div className="h-full overflow-y-auto bg-gray-900">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl mb-4">
            <ChefHat className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Recipe Discovery</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Discover authentic recipes from cuisines around the world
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
                  placeholder="Search for any dish: 'Butter Chicken', 'Chocolate Cake', 'Vegan Tacos'..."
                  className="pr-16"
                  disabled={isLoading}
                  leftIcon={<Search className="w-5 h-5" />}
                />
                <Button
                  type="submit"
                  disabled={isLoading || !query.trim()}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10 px-4"
                >
                  {isLoading ? <Spinner size="sm" /> : 'Search'}
                </Button>
              </div>

              {/* Quick Options */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">Popular Cuisines</label>
                  <div className="flex flex-wrap gap-2">
                    {cuisineExamples.slice(0, 8).map((cuisine) => (
                      <Button
                        key={cuisine}
                        variant="ghost"
                        size="sm"
                        onClick={() => setQuery(cuisine)}
                        className="text-sm"
                      >
                        {cuisine}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">Dietary Preferences</label>
                  <div className="flex flex-wrap gap-2">
                    {dietaryOptions.map((diet) => (
                      <Button
                        key={diet}
                        variant="ghost"
                        size="sm"
                        onClick={() => setQuery(prev => prev ? `${prev} ${diet}` : diet)}
                        className="text-sm"
                      >
                        {diet}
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
                      <h3 className="font-semibold text-red-400">Recipe Not Found</h3>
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
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full mb-4">
                    <Spinner size="lg" className="text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Searching for recipes...
                  </h3>
                  <p className="text-gray-400">"{query}"</p>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recipe Display */}
        <AnimatePresence>
          {recipe && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="space-y-6"
            >
              {/* Recipe Header */}
              <Card glass>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl text-white mb-2">
                        {recipe.recipeName}
                      </CardTitle>
                      {recipe.cuisine && (
                        <div className="flex items-center gap-2 text-orange-400">
                          <Globe className="w-4 h-4" />
                          <span>{recipe.cuisine} Cuisine</span>
                        </div>
                      )}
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
                  
                  {recipe.description && (
                    <p className="text-gray-300 leading-relaxed border-l-4 border-orange-500 pl-4 py-2 italic">
                      {recipe.description}
                    </p>
                  )}
                </CardHeader>
                
                {/* Recipe Meta */}
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {recipe.prepTime && (
                      <div className="bg-gray-800/50 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-orange-400 mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="font-medium">Prep Time</span>
                        </div>
                        <p className="text-white font-semibold">{recipe.prepTime}</p>
                      </div>
                    )}
                    
                    {recipe.cookTime && (
                      <div className="bg-gray-800/50 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-orange-400 mb-1">
                          <ChefHat className="w-4 h-4" />
                          <span className="font-medium">Cook Time</span>
                        </div>
                        <p className="text-white font-semibold">{recipe.cookTime}</p>
                      </div>
                    )}
                    
                    {recipe.servings && (
                      <div className="bg-gray-800/50 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-orange-400 mb-1">
                          <Users className="w-4 h-4" />
                          <span className="font-medium">Servings</span>
                        </div>
                        <p className="text-white font-semibold">{recipe.servings}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Ingredients & Instructions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Ingredients */}
                <Card glass>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <BookOpen className="w-5 h-5 text-orange-400" />
                      Ingredients
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {recipe.ingredients.map((ingredient, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-start gap-3"
                        >
                          <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center mt-0.5 flex-shrink-0">
                            <div className="w-2 h-2 rounded-full bg-orange-400" />
                          </div>
                          <span className="text-gray-300">{ingredient}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {/* Instructions */}
                <Card glass>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <ChefHat className="w-5 h-5 text-orange-400" />
                      Instructions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-4">
                      {recipe.instructions.map((instruction, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex gap-4"
                        >
                          <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-semibold text-sm">
                              {index + 1}
                            </span>
                          </div>
                          <p className="text-gray-300 leading-relaxed pt-1">
                            {instruction}
                          </p>
                        </motion.li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              </div>

              {/* Notes */}
              {recipe.notes && (
                <Card className="border-yellow-500/30 bg-yellow-500/5">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-yellow-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-yellow-400 mb-1">Chef's Notes</h4>
                        <p className="text-yellow-200">{recipe.notes}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!isLoading && !recipe && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-800 rounded-full mb-6">
              <ChefHat className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Ready to Cook
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Search for any dish and discover authentic recipes from around the world
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
