import React, { useState, useEffect } from 'react'
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  IconButton,
  TextField,
  InputAdornment,
  Fab
} from '@mui/material'
import {
  Add,
  Remove,
  Star,
  Timer,
  Search,
  FiberManualRecord,
  ShoppingCart
} from '@mui/icons-material'
import { useParams, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { api } from '../services/api'
import toast from 'react-hot-toast'

const RestaurantMenu = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [menuItems, setMenuItems] = useState([])
  const [filteredItems, setFilteredItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all') // all, veg, non-veg
  
  const { 
    cart, 
    addToCart, 
    updateQuantity, 
    selectedRestaurant, 
    getCartTotal,
    getCartItemCount 
  } = useCart()

  useEffect(() => {
    if (!selectedRestaurant) {
      navigate('/')
      return
    }
    fetchMenuItems()
  }, [id, selectedRestaurant, navigate])

  useEffect(() => {
    filterMenuItems()
  }, [menuItems, searchTerm, filter])

  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      const data = await api.getMenuItems(selectedRestaurant.cuisine)
      setMenuItems(data)
      setFilteredItems(data)
    } catch (err) {
      setError('Failed to load menu items. Please try again.')
      toast.error('Failed to load menu')
    } finally {
      setLoading(false)
    }
  }

  const filterMenuItems = () => {
    let filtered = menuItems.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (filter === 'veg') {
      filtered = filtered.filter(item => item.veg)
    } else if (filter === 'non-veg') {
      filtered = filtered.filter(item => !item.veg)
    }

    setFilteredItems(filtered)
  }

  const getItemQuantity = (itemId) => {
    const item = cart.find(cartItem => cartItem.id === itemId)
    return item ? item.quantity : 0
  }

  const handleAddItem = (item) => {
    addToCart(item)
  }

  const handleQuantityChange = (itemId, change) => {
    const currentQuantity = getItemQuantity(itemId)
    const newQuantity = currentQuantity + change
    
    if (newQuantity >= 0) {
      updateQuantity(itemId, newQuantity)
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
        <Alert severity="error">{error}</Alert>
      </Container>
    )
  }

  return (
    <Container sx={{ mt: 3, mb: 4 }}>
      {/* Restaurant Header */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          {selectedRestaurant?.name}
        </Typography>
        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
          <Chip label={selectedRestaurant?.cuisine} color="primary" />
          <Box display="flex" alignItems="center">
            <Star sx={{ color: '#ff6347', mr: 0.5 }} />
            <Typography variant="body1">{selectedRestaurant?.rating}</Typography>
          </Box>
          <Box display="flex" alignItems="center">
            <Timer sx={{ mr: 0.5 }} />
            <Typography variant="body2">{selectedRestaurant?.deliveryTime}</Typography>
          </Box>
          <Typography variant="body2">
            Min Order: ₹{selectedRestaurant?.minOrder}
          </Typography>
        </Box>
      </Paper>

      {/* Search and Filter */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ maxWidth: 400 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        
        <Box display="flex" gap={1}>
          <Chip
            label="All"
            onClick={() => setFilter('all')}
            color={filter === 'all' ? 'primary' : 'default'}
            clickable
          />
          <Chip
            label="Veg"
            onClick={() => setFilter('veg')}
            color={filter === 'veg' ? 'success' : 'default'}
            clickable
            icon={<FiberManualRecord sx={{ color: 'green', fontSize: 12 }} />}
          />
          <Chip
            label="Non-Veg"
            onClick={() => setFilter('non-veg')}
            color={filter === 'non-veg' ? 'error' : 'default'}
            clickable
            icon={<FiberManualRecord sx={{ color: 'red', fontSize: 12 }} />}
          />
        </Box>
      </Box>

      {/* Menu Items Grid */}
      <Grid container spacing={3}>
        {filteredItems.map((item) => (
          <Grid item xs={12} md={6} key={item.id}>
            <Card 
              elevation={2}
              sx={{ 
                height: '100%',
                display: 'flex',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                }
              }}
            >
              <CardMedia
                component="img"
                sx={{ width: 140, height: 140, objectFit: 'cover' }}
                image={item.image}
                alt={item.name}
              />
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box display="flex" alignItems="flex-start" justifyContent="space-between">
                  <Box flex={1}>
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <FiberManualRecord 
                        sx={{ 
                          fontSize: 12, 
                          color: item.veg ? 'green' : 'red' 
                        }} 
                      />
                      <Typography variant="h6" component="div">
                        {item.name}
                      </Typography>
                      {item.bestseller && (
                        <Chip 
                          label="Bestseller" 
                          size="small" 
                          color="secondary" 
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {item.description}
                    </Typography>
                    
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <Rating value={parseFloat(item.rating)} readOnly size="small" />
                      <Typography variant="body2" color="text.secondary">
                        {item.rating}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        • {item.preparationTime}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box display="flex" alignItems="center" justifyContent="space-between" mt="auto">
                  <Typography variant="h6" color="primary">
                    ₹{item.price}
                  </Typography>
                  
                  {getItemQuantity(item.id) === 0 ? (
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Add />}
                      onClick={() => handleAddItem(item)}
                      sx={{ minWidth: 100 }}
                    >
                      Add
                    </Button>
                  ) : (
                    <Box display="flex" alignItems="center" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleQuantityChange(item.id, -1)}
                        sx={{ 
                          border: '1px solid',
                          borderColor: 'primary.main'
                        }}
                      >
                        <Remove />
                      </IconButton>
                      <Typography 
                        variant="h6" 
                        sx={{ minWidth: 30, textAlign: 'center' }}
                      >
                        {getItemQuantity(item.id)}
                      </Typography>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleQuantityChange(item.id, 1)}
                        sx={{ 
                          border: '1px solid',
                          borderColor: 'primary.main'
                        }}
                      >
                        <Add />
                      </IconButton>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredItems.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary">
            No items found matching your search.
          </Typography>
        </Box>
      )}

      {/* Floating Cart Button */}
      {getCartItemCount() > 0 && (
        <Fab
          color="primary"
          variant="extended"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000
          }}
          onClick={() => navigate('/cart')}
        >
          <ShoppingCart sx={{ mr: 1 }} />
          View Cart ({getCartItemCount()}) - ₹{getCartTotal()}
        </Fab>
      )}
    </Container>
  )
}

// Add Rating component import if not already imported
import { Rating } from '@mui/material'

export default RestaurantMenu