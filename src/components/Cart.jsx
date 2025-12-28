import React from 'react'
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Alert,
  Chip,
  Card,
  CardContent,
  Grid
} from '@mui/material'
import {
  Add,
  Remove,
  Delete,
  ShoppingCart,
  ArrowBack,
  Receipt,
  FiberManualRecord,
  LocalShipping,
  Restaurant as RestaurantIcon
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

const Cart = () => {
  const navigate = useNavigate()
  const {
    cart,
    selectedRestaurant,
    updateQuantity,
    removeFromCart,
    getCartTotal,
    clearCart
  } = useCart()

  const handleQuantityChange = (itemId, change) => {
    const item = cart.find(cartItem => cartItem.id === itemId)
    if (item) {
      const newQuantity = item.quantity + change
      if (newQuantity <= 0) {
        removeFromCart(itemId)
      } else {
        updateQuantity(itemId, newQuantity)
      }
    }
  }

  const handleCheckout = () => {
    const subtotal = getCartTotal()
    if (selectedRestaurant && subtotal < selectedRestaurant.minOrder) {
      toast.error(`Minimum order amount is ₹${selectedRestaurant.minOrder}`)
      return
    }
    navigate('/bill')
  }

  if (cart.length === 0) {
    return (
      <Container sx={{ mt: 4, textAlign: 'center' }}>
        <Paper elevation={2} sx={{ p: 4 }}>
          <ShoppingCart sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Your cart is empty
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Add some delicious items from the menu
          </Typography>
          <Button
            variant="contained"
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            sx={{ mt: 2 }}
          >
            Browse Restaurants
          </Button>
        </Paper>
      </Container>
    )
  }

  const subtotal = getCartTotal()
  const isMinOrderMet = !selectedRestaurant || subtotal >= selectedRestaurant.minOrder

  return (
    <Container sx={{ mt: 3, mb: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(`/restaurant/${selectedRestaurant?.id}`)}
        sx={{ mb: 2 }}
      >
        Back to Menu
      </Button>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5">
                Your Cart ({cart.length} {cart.length === 1 ? 'item' : 'items'})
              </Typography>
              <Button
                color="error"
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear the cart?')) {
                    clearCart()
                    toast.success('Cart cleared')
                  }
                }}
              >
                Clear Cart
              </Button>
            </Box>

            {selectedRestaurant && (
              <Alert severity="info" sx={{ mb: 2 }}>
                <Box display="flex" alignItems="center" gap={1}>
                  <RestaurantIcon />
                  <Typography variant="body2">
                    Ordering from <strong>{selectedRestaurant.name}</strong>
                  </Typography>
                </Box>
              </Alert>
            )}

            <List>
              {cart.map((item, index) => (
                <React.Fragment key={item.id}>
                  <ListItem sx={{ py: 2, px: 0 }}>
                    <ListItemAvatar>
                      <Avatar
                        src={item.image}
                        alt={item.name}
                        sx={{ width: 60, height: 60, mr: 2 }}
                      />
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <FiberManualRecord
                            sx={{
                              fontSize: 12,
                              color: item.veg ? 'green' : 'red'
                            }}
                          />
                          <Typography variant="h6">{item.name}</Typography>
                        </Box>
                      }
                      secondary={
                        <Typography variant="body2" color="text.secondary">
                          ₹{item.price} per item
                        </Typography>
                      }
                    />
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <IconButton
                          size="small"
                          onClick={() => handleQuantityChange(item.id, -1)}
                          sx={{ border: '1px solid #ddd' }}
                        >
                          <Remove />
                        </IconButton>
                        <Typography sx={{ minWidth: 30, textAlign: 'center' }}>
                          {item.quantity}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleQuantityChange(item.id, 1)}
                          sx={{ border: '1px solid #ddd' }}
                        >
                          <Add />
                        </IconButton>
                      </Box>
                      <Typography variant="h6" sx={{ minWidth: 80, textAlign: 'right' }}>
                        ₹{item.price * item.quantity}
                      </Typography>
                      <IconButton
                        color="error"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </ListItem>
                  {index < cart.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={2} sx={{ position: 'sticky', top: 80 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              
              <Box sx={{ my: 2 }}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body1">Subtotal</Typography>
                  <Typography variant="body1">₹{subtotal}</Typography>
                </Box>
                
                {selectedRestaurant && (
                  <>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2" color="text.secondary">
                        <LocalShipping sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                        Delivery Fee
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        ₹{selectedRestaurant.deliveryFee}
                      </Typography>
                    </Box>
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <Box display="flex" justifyContent="space-between" mb={2}>
                      <Typography variant="h6">Total</Typography>
                      <Typography variant="h6" color="primary">
                        ₹{subtotal + selectedRestaurant.deliveryFee}
                      </Typography>
                    </Box>

                    {!isMinOrderMet && (
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        Add ₹{selectedRestaurant.minOrder - subtotal} more to meet minimum order
                      </Alert>
                    )}
                  </>
                )}
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<Receipt />}
                onClick={handleCheckout}
                disabled={!isMinOrderMet}
              >
                Proceed to Checkout
              </Button>

              {selectedRestaurant && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    * Taxes and additional charges will be calculated at checkout
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Offers Section */}
          <Card elevation={1} sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom>
                Available Offers
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Chip
                  label="10% off on orders above ₹500"
                  size="small"
                  color="success"
                  variant="outlined"
                />
                <Chip
                  label="Free delivery on orders above ₹300"
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  )
}

export default Cart