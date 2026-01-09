import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import './OrderTrackingPage.css'

function OrderTrackingPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await apiRequest('/api/orders')
      console.log('Fetched orders:', response)
      
      if (response.orders) {
        setOrders(response.orders)
      } else {
        setOrders(response || [])
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      // Fallback to empty array
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || 
                          order.status?.toLowerCase() === statusFilter.toLowerCase()
    
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return '#28a745'
      case 'shipped':
      case 'in transit':
        return '#007bff'
      case 'confirmed':
      case 'processing':
        return '#ffc107'
      case 'cancelled':
        return '#dc3545'
      default:
        return '#6c757d'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date'
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  const handleTrackOrder = (orderNumber) => {
    navigate(`/order-confirmation?orderId=${orderNumber}`)
  }

  const handleRepeatOrder = async (order) => {
    try {
      console.log('Repeating order:', order)
      
      // First fetch the complete order details with items
      const orderDetails = await apiRequest(`/api/orders/${order.orderNumber}`)
      console.log('Fetched order details:', orderDetails)
      
      if (!orderDetails.items || orderDetails.items.length === 0) {
        alert('No items found to repeat this order')
        return
      }

      // Add items to cart
      for (const item of orderDetails.items) {
        const cartItem = {
          productId: item.productId,
          quantity: item.quantity
        }
        
        await apiRequest('/api/cart/items', {
          method: 'POST',
          body: JSON.stringify(cartItem)
        })
      }

      alert('Order items added to cart successfully!')
      navigate('/shopping-cart')
    } catch (error) {
      console.error('Failed to repeat order:', error)
      alert('Failed to repeat order. Please try again.')
    }
  }

  const getStatusTimeline = (status) => {
    const steps = [
      { name: 'Order placed', active: true },
      { name: 'Confirmed', active: ['confirmed', 'shipped', 'delivered'].includes(status?.toLowerCase()) },
      { name: 'Shipped', active: ['shipped', 'delivered'].includes(status?.toLowerCase()) },
      { name: 'Delivered', active: status?.toLowerCase() === 'delivered' }
    ]
    
    return steps
  }

  if (loading) {
    return (
      <div className="order-tracking-page">
        <div className="loading-spinner">Loading orders...</div>
      </div>
    )
  }

  return (
    <div className="order-tracking-page">
      <h2>Track Your Orders</h2>
      
      <div className="tracking-controls">
        <input 
          type="text" 
          placeholder="Search order ID" 
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button 
          className={`status-btn ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          All
        </button>
        <button 
          className={`status-btn ${statusFilter === 'confirmed' ? 'active' : ''}`}
          onClick={() => setStatusFilter('confirmed')}
        >
          Confirmed
        </button>
        <button 
          className={`status-btn ${statusFilter === 'shipped' ? 'active' : ''}`}
          onClick={() => setStatusFilter('shipped')}
        >
          In Transit
        </button>
        <button 
          className={`status-btn ${statusFilter === 'delivered' ? 'active' : ''}`}
          onClick={() => setStatusFilter('delivered')}
        >
          Delivered
        </button>
        <button 
          className={`status-btn ${statusFilter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setStatusFilter('cancelled')}
        >
          Canceled
        </button>
      </div>

      <div className="tracking-items">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order, index) => (
            <div key={order.id || index} className="tracking-item">
              <div className="tracking-left">
                <h3>#{order.orderNumber}</h3>
                <p>{formatDate(order.createdAt)}</p>
                <p>{order.items?.length || 0} items • ₹{order.totalAmount?.toFixed(2) || '0.00'}</p>
              </div>
              <div className="tracking-middle">
                <div className="status-timeline">
                  {getStatusTimeline(order.status).map((step, stepIndex) => (
                    <div key={stepIndex} className="timeline-step">
                      <div className={`timeline-dot ${step.active ? 'active' : ''}`}></div>
                      <span>{step.name}</span>
                      {stepIndex < getStatusTimeline(order.status).length - 1 && (
                        <div className="timeline-line"></div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="tracking-right">
                <p className="status" style={{ color: getStatusColor(order.status) }}>
                  {order.status || 'Unknown'}
                </p>
                <button 
                  className="track-btn" 
                  onClick={() => handleTrackOrder(order.orderNumber)}
                >
                  Track order
                </button>
                <button 
                  className="repeat-btn" 
                  onClick={() => handleRepeatOrder(order)}
                  disabled={order.status === 'cancelled'}
                >
                  Repeat now
                </button>
                {order.estimatedDelivery && (
                  <p className="note">Est. delivery: {formatDate(order.estimatedDelivery)}</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="no-orders">
            <p>No orders found</p>
            <button onClick={() => navigate('/catalogue')} className="shop-now-btn">
              Shop Now
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderTrackingPage
