import React from 'react'
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Badge, 
  IconButton, 
  Box,
  Button 
} from '@mui/material'
import { 
  ShoppingCart, 
  Restaurant, 
  Home,
  Receipt 
} from '@mui/icons-material'
import { useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const Navbar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { getCartItemCount, selectedRestaurant } = useCart()
  const cartCount = getCartItemCount()

  return (
    <AppBar position="sticky" elevation={2}>
      <Toolbar>
        <Restaurant sx={{ mr: 2, fontSize: 30 }} />
        <Typography
          variant="h6"
          component="div"
          sx={{ cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          FoodieHub
        </Typography>

        <Box sx={{ flexGrow: 1, ml: 4, display: { xs: 'none', md: 'flex' } }}>
          <Button
            color="inherit"
            startIcon={<Home />}
            onClick={() => navigate('/')}
            sx={{ 
              mx: 1,
              borderBottom: location.pathname === '/' ? '2px solid white' : 'none'
            }}
          >
            Restaurants
          </Button>
          
          {selectedRestaurant && (
            <Button
              color="inherit"
              onClick={() => navigate(`/restaurant/${selectedRestaurant.id}`)}
              sx={{ 
                mx: 1,
                borderBottom: location.pathname.includes('/restaurant/') ? '2px solid white' : 'none'
              }}
            >
              Menu
            </Button>
          )}

          {location.pathname === '/bill' && (
            <Button
              color="inherit"
              startIcon={<Receipt />}
              sx={{ 
                mx: 1,
                borderBottom: '2px solid white'
              }}
            >
              Bill
            </Button>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {selectedRestaurant && (
            <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
              {selectedRestaurant.name}
            </Typography>
          )}
          
          <IconButton
            color="inherit"
            onClick={() => navigate('/cart')}
            sx={{ ml: 2 }}
          >
            <Badge badgeContent={cartCount} color="secondary">
              <ShoppingCart />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default Navbar