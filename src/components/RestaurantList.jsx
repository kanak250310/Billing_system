import React, { useState, useEffect } from 'react'
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActionArea,
  Typography,
  Chip,
  Box,
  CircularProgress,
  Alert,
  Rating,
  InputAdornment,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material'
import {
  AccessTime,
  LocalShipping,
  Search,
  Star
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { api } from '../services/api'
import toast from 'react-hot-toast'

const RestaurantList = () => {
  const [restaurants, setRestaurants] = useState([])
  const [filteredRestaurants, setFilteredRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('rating')
  
  const navigate = useNavigate()
  const { setSelectedRestaurant, clearCart, cart } = useCart()

  useEffect(() => {
    fetchRestaurants()
  }, [])

  useEffect(() => {
    filterAndSortRestaurants()
  }, [restaurants, searchTerm, sortBy])

  const fetchRestaurants = async () => {
    try {
      setLoading(true)
      const data = await api.getRestaurants()
      setRestaurants(data)
      setFilteredRestaurants(data)
    } catch (err) {
      setError('Failed to load restaurants. Please try again.')
      toast.error('Failed to load restaurants')
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortRestaurants = () => {
    let filtered = restaurants.filter(restaurant =>
      restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase())
    )

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return parseFloat(b.rating) - parseFloat(a.rating)
        case 'deliveryTime':
          return parseInt(a.deliveryTime) - parseInt(b.deliveryTime)
        case 'minOrder':
          return a.minOrder - b.minOrder
        default:
          return 0
      }
    })

    setFilteredRestaurants(filtered)
  }

  const handleRestaurantSelect = (restaurant) => {
    if (cart.length > 0) {
      if (window.confirm('Selecting a new restaurant will clear your current cart. Continue?')) {
        clearCart()
        setSelectedRestaurant(restaurant)
        navigate(`/restaurant/${restaurant.id}`)
      }
    } else {
      setSelectedRestaurant(restaurant)
      navigate(`/restaurant/${restaurant.id}`)
    }
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress size={60} />
      </Box>
    )
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Container>
    )
  }

  return (
    <Container sx={{ mt: 3, mb: 4 }}>
      <Typography variant="h4" gutterBottom align="center" sx={{ mb: 4 }}>
        Choose Your Favorite Restaurant
      </Typography>

      {/* Search and Filter Bar */}
      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search restaurants or cuisines..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ flex: 1, minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Sort By</InputLabel>
          <Select
            value={sortBy}
            label="Sort By"
            onChange={(e) => setSortBy(e.target.value)}
          >
            <MenuItem value="rating">Rating</MenuItem>
            <MenuItem value="deliveryTime">Delivery Time</MenuItem>
            <MenuItem value="minOrder">Min Order</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3}>
        {filteredRestaurants.map((restaurant) => (
          <Grid item xs={12} sm={6} md={4} key={restaurant.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6,
                },
              }}
            >
              <CardActionArea
                onClick={() => handleRestaurantSelect(restaurant)}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={restaurant.image}
                  alt={restaurant.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h6" component="div">
                    {restaurant.name}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" mb={1}>
                    <Rating value={parseFloat(restaurant.rating)} readOnly size="small" />
                    <Typography variant="body2" color="text.secondary" ml={1}>
                      {restaurant.rating}
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="text.secondary" paragraph>
                    {restaurant.cuisine} Cuisine
                  </Typography>

                  <Box display="flex" gap={1} flexWrap="wrap">
                    <Chip
                      icon={<AccessTime />}
                      label={restaurant.deliveryTime}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      icon={<LocalShipping />}
                      label={`₹${restaurant.deliveryFee} Delivery`}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary" mt={1}>
                    Min order: ₹{restaurant.minOrder}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredRestaurants.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary">
            No restaurants found matching your search.
          </Typography>
        </Box>
      )}
    </Container>
  )
}

export default RestaurantList