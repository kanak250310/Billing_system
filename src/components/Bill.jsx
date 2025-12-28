import React, { useEffect, useState, useRef } from 'react'
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Alert,
  Chip,
  Grid,
  Card,
  CardContent,
  LinearProgress
} from '@mui/material'
import {
  Print,
  Download,
  CheckCircle,
  Restaurant,
  ArrowBack,
  Home,
  AccessTime,
  LocalShipping,
  Phone,
  LocationOn
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { TAX_CONFIG } from '../utils/constants'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const Bill = () => {
  const navigate = useNavigate()
  const billRef = useRef(null)
  const { cart, selectedRestaurant, clearCart, getCartTotal } = useCart()
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderId] = useState(`ORD${Date.now()}`)
  const [orderDate] = useState(new Date())
  const [orderItems, setOrderItems] = useState([])
  const [orderRestaurant, setOrderRestaurant] = useState(null)
  const [orderTotal, setOrderTotal] = useState(0)
  const [processing, setProcessing] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (cart.length === 0 && !orderPlaced && orderItems.length === 0) {
      navigate('/cart')
      return
    }

    if (cart.length > 0 && !orderPlaced) {
      setOrderItems([...cart])
      setOrderRestaurant(selectedRestaurant)
      setOrderTotal(getCartTotal())
    }
  }, [cart, navigate, orderPlaced, selectedRestaurant, getCartTotal, orderItems.length])

  const calculateBill = () => {
    const subtotal = orderPlaced ? orderTotal : getCartTotal()
    const cgst = (subtotal * TAX_CONFIG.cgst) / 100
    const sgst = (subtotal * TAX_CONFIG.sgst) / 100
    const serviceCharge = (subtotal * TAX_CONFIG.serviceCharge) / 100
    const deliveryFee = (orderPlaced ? orderRestaurant : selectedRestaurant)?.deliveryFee || 0
    const packagingFee = TAX_CONFIG.packagingFee
    const platformFee = TAX_CONFIG.platformFee
    
    const totalTax = cgst + sgst
    const totalCharges = serviceCharge + deliveryFee + packagingFee + platformFee
    const grandTotal = subtotal + totalTax + totalCharges

    return {
      subtotal,
      cgst,
      sgst,
      serviceCharge,
      deliveryFee,
      packagingFee,
      platformFee,
      totalTax,
      totalCharges,
      grandTotal
    }
  }

  const handlePrint = () => {
    window.print()
    toast.success('Printing bill...')
  }

  const handleDownloadPDF = async () => {
    setDownloading(true)
    const loadingToast = toast.loading('Generating PDF...')

    try {
      const billElement = billRef.current
      
      // Create a clone of the bill element for PDF generation
      const clonedElement = billElement.cloneNode(true)
      clonedElement.style.width = '800px'
      clonedElement.style.padding = '40px'
      clonedElement.style.backgroundColor = 'white'
      clonedElement.style.position = 'absolute'
      clonedElement.style.left = '-9999px'
      clonedElement.style.top = '0'
      
      document.body.appendChild(clonedElement)

      // Generate canvas with better options
      const canvas = await html2canvas(clonedElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800,
        onclone: (clonedDoc) => {
          // Remove any MUI specific classes that might cause issues
          const elements = clonedDoc.querySelectorAll('[class*="Mui"]')
          elements.forEach(el => {
            if (el.style) {
              el.style.boxShadow = 'none'
              el.style.transform = 'none'
              el.style.transition = 'none'
            }
          })
        }
      })

      // Remove the cloned element
      document.body.removeChild(clonedElement)

      // Create PDF
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true
      })

      const imgWidth = 210
      const pageHeight = 297
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0

      // Add image to PDF
      pdf.addImage(
        canvas.toDataURL('image/jpeg', 0.95),
        'JPEG',
        0,
        position,
        imgWidth,
        imgHeight
      )
      heightLeft -= pageHeight

      // Add new pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(
          canvas.toDataURL('image/jpeg', 0.95),
          'JPEG',
          0,
          position,
          imgWidth,
          imgHeight
        )
        heightLeft -= pageHeight
      }

      // Save PDF
      pdf.save(`FoodieHub_Bill_${orderId}.pdf`)
      
      toast.dismiss(loadingToast)
      toast.success('Bill downloaded successfully!')
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast.dismiss(loadingToast)
      toast.error('Failed to download bill. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const handlePlaceOrder = async () => {
    setProcessing(true)
    setOrderItems([...cart])
    setOrderRestaurant(selectedRestaurant)
    setOrderTotal(getCartTotal())
    
    setTimeout(() => {
      setOrderPlaced(true)
      setProcessing(false)
      toast.success('Order placed successfully!')
    }, 2000)
  }

  const handleNewOrder = () => {
    clearCart()
    navigate('/')
  }

  const billDetails = calculateBill()
  const currentRestaurant = orderPlaced ? orderRestaurant : selectedRestaurant
  const currentItems = orderPlaced ? orderItems : cart

  if (!currentRestaurant) {
    return (
      <Container sx={{ mt: 4, textAlign: 'center' }}>
        <Alert severity="error">No restaurant selected</Alert>
        <Button
          variant="contained"
          startIcon={<Home />}
          onClick={() => navigate('/')}
          sx={{ mt: 2 }}
        >
          Go to Home
        </Button>
      </Container>
    )
  }

    return (
    <Container sx={{ mt: 3, mb: 4 }} className="bill-container">
      {!orderPlaced && (
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/cart')}
          sx={{ mb: 2 }}
          disabled={processing}
        >
          Back to Cart
        </Button>
      )}

      {(processing || downloading) && (
        <LinearProgress sx={{ mb: 2 }} />
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {/* PDF Content Wrapper */}
          <div ref={billRef} style={{ backgroundColor: 'white' }}>
            <Paper 
              elevation={2} 
              sx={{ p: 4 }} 
              className="bill-paper"
              style={{ boxShadow: 'none', border: '1px solid #e0e0e0' }}
            >
              {/* Header */}
              <Box textAlign="center" mb={4} pb={2} style={{ borderBottom: '2px solid #ff6347' }}>
                <Typography variant="h3" style={{ color: '#ff6347', fontWeight: 'bold', marginBottom: '8px' }}>
                  FoodieHub
                </Typography>
                <Typography variant="h5" gutterBottom>
                  {orderPlaced ? 'Order Confirmed!' : 'Order Summary'}
                </Typography>
                {orderPlaced && (
                  <CheckCircle style={{ fontSize: 60, color: '#4caf50', marginBottom: 16, marginTop: 16 }} />
                )}
              </Box>

              {/* Restaurant Details */}
              <Box mb={3} p={2} style={{ backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Restaurant style={{ color: '#ff6347' }} />
                  <Typography variant="h6" style={{ fontWeight: 600 }}>
                    {currentRestaurant.name}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1} style={{ color: '#666' }}>
                  <LocationOn fontSize="small" />
                  <Typography variant="body2">
                    {currentRestaurant.address || '123 Food Street, City'}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1} style={{ color: '#666' }}>
                  <Phone fontSize="small" />
                  <Typography variant="body2">
                    {currentRestaurant.phone || '+91 9876543210'}
                  </Typography>
                </Box>
              </Box>

              {/* Order Details */}
              <Box mb={3}>
                <Typography variant="h6" gutterBottom style={{ fontWeight: 600 }}>
                  Order Details
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <span style={{ 
                    padding: '4px 12px', 
                    border: '1px solid #ddd', 
                    borderRadius: '16px',
                    fontSize: '14px'
                  }}>
                    Order ID: {orderId}
                  </span>
                  <span style={{ 
                    padding: '4px 12px', 
                    border: '1px solid #ddd', 
                    borderRadius: '16px',
                    fontSize: '14px'
                  }}>
                    Date: {orderDate.toLocaleDateString()}
                  </span>
                  <span style={{ 
                    padding: '4px 12px', 
                    border: '1px solid #ddd', 
                    borderRadius: '16px',
                    fontSize: '14px'
                  }}>
                    Time: {orderDate.toLocaleTimeString()}
                  </span>
                  {orderPlaced && (
                    <span style={{ 
                      padding: '4px 12px', 
                      backgroundColor: '#4caf50',
                      color: 'white',
                      borderRadius: '16px',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <CheckCircle style={{ fontSize: 16 }} /> Paid
                    </span>
                  )}
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Items Table */}
              <Box>
                <Typography variant="h6" gutterBottom style={{ fontWeight: 600 }}>
                  Order Items
                </Typography>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {currentItems.map((item, index) => (
                      <tr key={item.id} style={{ 
                        borderBottom: '1px solid #eee',
                        backgroundColor: index % 2 === 0 ? '#ffffff' : '#fafafa' 
                      }}>
                        <td style={{ padding: '12px 8px' }}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography>{item.name}</Typography>
                            {item.veg && (
                              <span style={{
                                fontSize: '12px',
                                padding: '2px 8px',
                                backgroundColor: '#4caf50',
                                color: 'white',
                                borderRadius: '4px'
                              }}>
                                Veg
                              </span>
                            )}
                          </Box>
                        </td>
                        <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                          {item.quantity} x ₹{item.price}
                        </td>
                        <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold' }}>
                          ₹{item.quantity * item.price}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <Box mt={3}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      {/* Subtotal */}
                      <tr>
                        <td style={{ padding: '8px', width: '70%' }}>Subtotal</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          ₹{billDetails.subtotal.toFixed(2)}
                        </td>
                      </tr>

                      {/* Taxes */}
                      <tr style={{ backgroundColor: '#f5f5f5' }}>
                        <td style={{ padding: '8px' }}>CGST ({TAX_CONFIG.cgst}%)</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          ₹{billDetails.cgst.toFixed(2)}
                        </td>
                      </tr>
                      <tr style={{ backgroundColor: '#f5f5f5' }}>
                        <td style={{ padding: '8px' }}>SGST ({TAX_CONFIG.sgst}%)</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          ₹{billDetails.sgst.toFixed(2)}
                        </td>
                      </tr>

                      {/* Charges */}
                      <tr>
                        <td style={{ padding: '8px' }}>Service Charge ({TAX_CONFIG.serviceCharge}%)</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          ₹{billDetails.serviceCharge.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '8px' }}>Delivery Fee</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>₹{billDetails.deliveryFee}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '8px' }}>Packaging Fee</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>₹{billDetails.packagingFee}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '8px' }}>Platform Fee</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>₹{billDetails.platformFee}</td>
                      </tr>

                      {/* Grand Total */}
                      <tr style={{ 
                        borderTop: '2px solid #333',
                        backgroundColor: '#ff6347',
                        color: 'white'
                      }}>
                        <td style={{ padding: '12px', fontSize: '18px', fontWeight: 'bold' }}>
                          Grand Total
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', fontSize: '18px', fontWeight: 'bold' }}>
                          ₹{billDetails.grandTotal.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Box>
              </Box>

              {/* Footer */}
              <Box mt={4} textAlign="center" pt={3} style={{ borderTop: '1px solid #ddd' }}>
                <Typography variant="body2" style={{ color: '#666', marginBottom: '4px' }}>
                  Thank you for ordering with FoodieHub!
                </Typography>
                <Typography variant="body2" style={{ color: '#666' }}>
                  For support, contact: support@foodiehub.com | +91 1234567890
                </Typography>
              </Box>
            </Paper>
          </div>

          {/* Action Buttons - Outside the PDF area */}
          <Box display="flex" gap={2} mt={4} justifyContent="center" flexWrap="wrap">
            {!orderPlaced ? (
              <Button
                variant="contained"
                size="large"
                onClick={handlePlaceOrder}
                fullWidth
                disabled={processing}
                sx={{ maxWidth: 300 }}
              >
                {processing ? 'Processing...' : `Place Order - ₹${billDetails.grandTotal.toFixed(2)}`}
              </Button>
            ) : (
              <>
                <Button
                  variant="outlined"
                  startIcon={<Print />}
                  onClick={handlePrint}
                  disabled={downloading}
                >
                  Print Bill
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<Download />}
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                >
                  {downloading ? 'Generating PDF...' : 'Download PDF'}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Home />}
                  onClick={handleNewOrder}
                  disabled={downloading}
                >
                  New Order
                </Button>
              </>
            )}
          </Box>
        </Grid>

        {/* Side Panel */}
        <Grid item xs={12} md={4}>
          {orderPlaced && (
            <Card elevation={2}>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <AccessTime color="primary" />
                  <Typography variant="h6">Delivery Time</Typography>
                </Box>
                <Typography variant="body1" gutterBottom>
                  Estimated delivery: {currentRestaurant.deliveryTime}
                </Typography>
                <Alert severity="info" sx={{ mt: 2 }}>
                  Your order is being prepared and will be delivered soon!
                </Alert>
              </CardContent>
            </Card>
          )}

          <Card elevation={2} sx={{ mt: orderPlaced ? 2 : 0 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Payment Summary
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2">Food Total</Typography>
                  <Typography variant="body2">₹{billDetails.subtotal.toFixed(2)}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2">Taxes (CGST + SGST)</Typography>
                  <Typography variant="body2">₹{billDetails.totalTax.toFixed(2)}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2">Service Charge</Typography>
                  <Typography variant="body2">₹{billDetails.serviceCharge.toFixed(2)}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2">Delivery & Other Charges</Typography>
                  <Typography variant="body2">
                    ₹{(billDetails.deliveryFee + billDetails.packagingFee + billDetails.platformFee).toFixed(2)}
                  </Typography>
                </Box>
                <Divider />
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="h6">Total Amount</Typography>
                  <Typography variant="h6" color="primary">
                    ₹{billDetails.grandTotal.toFixed(2)}
                  </Typography>
                </Box>
              </Box>

              {orderPlaced && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  Payment successful! Transaction ID: TXN{Date.now()}
                </Alert>
              )}
            </CardContent>
          </Card>

          {!orderPlaced && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Please review your order before placing it. All prices include applicable taxes.
            </Alert>
          )}

          {orderPlaced && (
            <Card elevation={1} sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  What's Next?
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Typography variant="body2" color="text.secondary">
                    • You will receive an SMS confirmation
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Track your order in real-time
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Delivery partner will call you upon arrival
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Container>
  )
}

export default Bill