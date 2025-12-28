import axios from 'axios'
import { RESTAURANT_CATEGORIES } from '../utils/constants'

// Using TheMealDB API as it's free and requires no authentication
const BASE_URL = 'https://www.themealdb.com/api/json/v1/1'

// Mock restaurant data generator
const generateRestaurantData = (category) => ({
  id: category,
  name: `${category} Express`,
  cuisine: category,
  rating: (3.5 + Math.random() * 1.5).toFixed(1),
  deliveryTime: `${25 + Math.floor(Math.random() * 20)}-${45 + Math.floor(Math.random() * 20)} min`,
  minOrder: 100 + Math.floor(Math.random() * 150),
  deliveryFee: 20 + Math.floor(Math.random() * 30),
  image: `https://source.unsplash.com/400x300/?${category},restaurant`,
  description: `Specializing in authentic ${category} cuisine with fresh ingredients.`,
  address: `${Math.floor(Math.random() * 999) + 1} Food Street, Culinary District`,
  phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`
})

export const api = {
  // Get all restaurants
  getRestaurants: async () => {
    try {
      // Get categories from the API
      const response = await axios.get(`${BASE_URL}/categories.php`)
      const categories = response.data.categories.slice(0, 12)
      
      // Transform categories into restaurant data
      const restaurants = categories.map(cat => ({
        ...generateRestaurantData(cat.strCategory),
        image: cat.strCategoryThumb
      }))
      
      return restaurants
    } catch (error) {
      console.error('Error fetching restaurants:', error)
      throw new Error('Failed to fetch restaurants')
    }
  },

  // Get menu items for a specific restaurant
  getMenuItems: async (category) => {
    try {
      const response = await axios.get(`${BASE_URL}/filter.php?c=${category}`)
      
      if (!response.data.meals) {
        return []
      }
      
      // Transform meals into menu items with pricing
      const menuItems = response.data.meals.map(meal => ({
        id: meal.idMeal,
        name: meal.strMeal,
        description: `Delicious ${category} dish prepared with authentic spices and ingredients`,
        price: 100 + Math.floor(Math.random() * 400),
        image: meal.strMealThumb,
        category: category,
        veg: ['Vegetarian', 'Vegan', 'Pasta', 'Side'].includes(category),
        bestseller: Math.random() > 0.7,
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        preparationTime: `${15 + Math.floor(Math.random() * 20)} min`
      }))
      
      return menuItems
    } catch (error) {
      console.error('Error fetching menu items:', error)
      throw new Error('Failed to fetch menu items')
    }
  },

  // Get detailed information about a meal
  getMealDetails: async (mealId) => {
    try {
      const response = await axios.get(`${BASE_URL}/lookup.php?i=${mealId}`)
      return response.data.meals[0]
    } catch (error) {
      console.error('Error fetching meal details:', error)
      throw new Error('Failed to fetch meal details')
    }
  }
}