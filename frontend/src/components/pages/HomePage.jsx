import { useState, useEffect } from 'react'
import { Carousel } from 'react-bootstrap'
import { apiRequest } from '../../utils/api'
import 'bootstrap/dist/css/bootstrap.min.css'

function HomePage() {
  const [index, setIndex] = useState(0);
  const [stats, setStats] = useState({
    ordersInTransit: 0,
    activeSubscriptions: 0,
    prescriptions: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleSelect = (selectedIndex) => {
    setIndex(selectedIndex);
  };

  const handleBannerClick = () => {
    window.location.href = '/catalogue';
  };

  const handleAddToCart = async (order) => {
    try {
      // Add all items from the order to cart
      if (order.items && order.items.length > 0) {
        for (const item of order.items) {
          await apiRequest('/cart/items', {
            method: 'POST',
            body: JSON.stringify({
              productId: item.productId || item.id,
              quantity: item.quantity || 1
            })
          });
        }
        alert(`Added ${order.items.length} items from order ${order.orderNumber} to cart!`);
      } else {
        alert('No items found in this order');
      }
    } catch (error) {
      console.error('Failed to add items to cart:', error);
      alert('Failed to add items to cart. Please try again.');
    }
  };

  const handleAddProductToCart = async (product) => {
    try {
      await apiRequest('/cart/items', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          quantity: 1
        })
      });
      alert(`Added ${product.name} to cart!`);
    } catch (error) {
      console.error('Failed to add product to cart:', error);
      alert('Failed to add product to cart. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Fetch real data from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch stats, recent orders, and products in parallel
        const [statsResponse, ordersResponse, productsResponse] = await Promise.all([
          apiRequest('/stats/dashboard'),
          apiRequest('/orders'),
          apiRequest('/products')
        ]);
        
        // Set stats
        setStats({
          ordersInTransit: statsResponse.ordersInTransit || 0,
          activeSubscriptions: statsResponse.activeSubscriptions || 0,
          prescriptions: statsResponse.prescriptions || 0
        });
        
        // Set recent orders (take first 2)
        const orders = ordersResponse.orders || [];
        setRecentOrders(orders.slice(0, 2));
        
        // Set recommended products (take first 2)
        const products = productsResponse.products || productsResponse || [];
        setRecommendedProducts(products.slice(0, 2));
        
        console.log('Real dashboard data fetched:', {
          userId: statsResponse.userId,
          stats: {
            orders: statsResponse.ordersInTransit,
            subscriptions: statsResponse.activeSubscriptions,
            prescriptions: statsResponse.prescriptions
          },
          recentOrdersCount: orders.slice(0, 2).length,
          recommendedProductsCount: products.slice(0, 2).length
        });
        
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.message);
        
        // Fallback to empty state
        setStats({
          ordersInTransit: 0,
          activeSubscriptions: 0,
          prescriptions: 0
        });
        setRecentOrders([]);
        setRecommendedProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    
    // Only refresh when user explicitly requests it (no auto-refresh)
  }, []);

  const banners = [
    {
      id: 1,
      image: "/images/banner1.png",
      alt: "Pharmacy",
      title: "Quality Medicines",
      subtitle: "Trusted healthcare products"
    },
    {
      id: 2,
      image: "/images/banner2.png", 
      alt: "Healthcare",
      title: "Expert Healthcare",
      subtitle: "Professional medical services"
    },
    {
      id: 3,
      image: "/images/banner3.png",
      alt: "Medicines Up To 70% OFF",
      title: "Amazing Deals",
      subtitle: "Up to 70% OFF on selected items"
    },
    {
      id: 4,
      image: "/images/banner4.png",
      alt: "Medicines Up To 70% OFF", 
      title: "Special Offers",
      subtitle: "Limited time discounts"
    }
  ];

  return (
    <div className="home-page">
      {/* Custom CSS for Carousel */}
      <style jsx>{`
        .banner-carousel-container {
          border-radius: 15px;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
        }
        
        .carousel-caption-custom {
          background: linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 100%);
          border-radius: 10px;
          padding: 2rem;
          backdrop-filter: blur(5px);
        }
        
        .carousel-caption-custom h3 {
          font-weight: 700;
          font-size: 2rem;
          margin-bottom: 0.5rem;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        }
        
        .carousel-caption-custom p {
          font-size: 1.1rem;
          margin-bottom: 0;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
        }
        
        .carousel-indicators-custom {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 2rem;
        }
        
        .indicator-btn {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 2px solid #007bff;
          background: transparent;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .indicator-btn:hover {
          background: #007bff;
          opacity: 0.7;
        }
        
        .indicator-btn.active {
          background: #007bff;
          transform: scale(1.2);
        }
        
        .carousel-control-prev-icon,
        .carousel-control-next-icon {
          background-color: rgba(0, 0, 0, 0.5);
          border-radius: 50%;
          padding: 20px;
        }
        
        .carousel-control-prev,
        .carousel-control-next {
          width: 50px;
          height: 50px;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(0, 0, 0, 0.3);
          border-radius: 50%;
          margin: 0 1rem;
        }
        
        .carousel-control-prev:hover,
        .carousel-control-next:hover {
          background: rgba(0, 0, 0, 0.6);
        }
        
        .loading-spinner {
          display: inline-block;
          animation: spin 1s linear infinite;
          font-size: 1.5rem;
          color: #007bff;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .stat-card {
          transition: all 0.3s ease;
        }
        
        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        
        .stat-value {
          font-size: 2.5rem;
          font-weight: 700;
          color: white;
          margin: 1rem 0;
          min-height: 3rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .stat-detail {
          color: #666;
          font-size: 0.9rem;
          margin-bottom: 0;
        }
      `}</style>

      {/* Bootstrap Carousel */}
      <div className="banner-carousel-container">
        <Carousel activeIndex={index} onSelect={handleSelect} interval={3000} fade controls={true} indicators={false}>
          {banners.map((banner) => (
            <Carousel.Item key={banner.id} onClick={handleBannerClick} style={{ cursor: 'pointer' }}>
              <img
                className="d-block w-100"
                src={banner.image}
                alt={banner.alt}
                style={{ height: '400px', objectFit: 'cover' }}
              />
              <Carousel.Caption className="carousel-caption-custom">
                <h3>{banner.title}</h3>
                <p>{banner.subtitle}</p>
              </Carousel.Caption>
            </Carousel.Item>
          ))}
        </Carousel>
      </div>

      {/* Custom Indicators */}
      <div className="carousel-indicators-custom">
        {banners.map((_, idx) => (
          <button
            key={idx}
            className={`indicator-btn ${index === idx ? 'active' : ''}`}
            onClick={() => setIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          background: '#ff4757', 
          color: 'white', 
          padding: '1rem', 
          margin: '1rem', 
          borderRadius: '8px' 
        }}>
          ⚠️ API Error: {error}
        </div>
      )}

      <div className="stats-section">
        <div className="stat-card">
          <h3>Orders in Transit</h3>
          <p className="stat-value">
            {loading ? (
              <span className="loading-spinner">⟳</span>
            ) : (
              stats.ordersInTransit
            )}
          </p>
          <p className="stat-detail" style={{ color: 'white' }}>
            {loading ? 'Loading...' : 
             stats.ordersInTransit > 0 ? 'Track your orders' : 'No orders'}
          </p>
          <span className="stat-arrow">›</span>
        </div>
        
        <div className="stat-card">
          <h3>Active Subscriptions</h3>
          <p className="stat-value">
            {loading ? (
              <span className="loading-spinner">⟳</span>
            ) : (
              stats.activeSubscriptions
            )}
          </p>
          <p className="stat-detail" style={{ color: 'white' }}>
            {loading ? 'Loading...' : 
             stats.activeSubscriptions > 0 ? 'Manage subscriptions' : 'No active subscriptions'}
          </p>
          <span className="stat-arrow">›</span>
        </div>
        
        <div className="stat-card">
          <h3>Prescriptions</h3>
          <p className="stat-value">
            {loading ? (
              <span className="loading-spinner">⟳</span>
            ) : (
              stats.prescriptions
            )}
          </p>
          <p className="stat-detail" style={{ color: 'white' }}>
            {loading ? 'Loading...' : 
             stats.prescriptions > 0 ? 'View prescriptions' : 'No prescriptions'}
          </p>
          <span className="stat-arrow">›</span>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick actions</h3>
        <div className="action-buttons">
          <button>Shop by Concern</button>
          <button>Shop by Category</button>
        </div>
      </div>

      <div className="bottom-section">
        <div className="recent-orders">
          <h3>Recent orders</h3>
          {recentOrders.length === 0 ? (
            <div className="order-item">
              <div className="order-info">
                <p style={{ color: 'white' }}>No recent orders</p>
                <p style={{ color: 'white' }}>Start shopping to see your orders here</p>
              </div>
            </div>
          ) : (
            recentOrders.map((order) => (
              <div className="order-item" key={order.id}>
                <div className="order-info">
                  <p>Order #{order.orderNumber} - {formatDate(order.createdAt)}</p>
                  <p>
                    {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''} · 
                    ₹{(order.totalAmount || 0).toFixed(2)} · 
                    {order.status?.replace('_', ' ') || 'Processing'}
                  </p>
                </div>
                <button 
                  className="add-to-cart-btn"
                  onClick={() => handleAddToCart(order)}
                >
                  Add to Cart
                </button>
              </div>
            ))
          )}
        </div>

        <div className="recommended">
          <h3>Recommended for you</h3>
          <div className="product-grid">
            {recommendedProducts.length === 0 ? (
              <>
                <div className="product-card">
                  <div className="product-image"></div>
                  <div className="product-info">
                    <p>No products available</p>
                    <p>Browse catalogue</p>
                  </div>
                </div>
                <div className="product-card">
                  <div className="product-image"></div>
                  <div className="product-info">
                    <p>No products available</p>
                    <p>Browse catalogue</p>
                  </div>
                </div>
              </>
            ) : (
              recommendedProducts.map((product) => (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: '#999' }}>No Image</span>
                      </div>
                    )}
                  </div>
                  <div className="product-info">
                    <p>{product.name || 'Product Name'}</p>
                    <p>₹{(product.currentPrice || product.price || 0).toFixed(2)}</p>
                    <button 
                      className="add-to-cart-btn"
                      onClick={() => handleAddProductToCart(product)}
                      style={{ marginTop: '10px', width: '100%' }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-footer">
        <a href="#">About Us</a>
        <a href="#">Terms and Conditions</a>
        <a href="#">Privacy Policy</a>
        <span>@Medbudy 2025</span>
      </div>
    </div>
  )
}

export default HomePage
