import { useNavigate } from 'react-router-dom'
import './OffersPage.css'

function OffersPage() {
  const navigate = useNavigate()
  const copyCouponCode = (code) => {
    navigator.clipboard.writeText(code)
      .then(() => {
        alert(`Coupon code ${code} copied to clipboard!`)
      })
      .catch(err => {
        console.error('Failed to copy coupon code:', err)
        alert('Failed to copy coupon code. Please try again.')
      })
  }

  return (
    <div className="offers-page">
      <h2>Offers</h2>

        <div className="main-offer">
        <h3>Flat 25% off on Vitamins</h3>
        <button className="shop-now-btn" onClick={() => navigate('/catalogue')}>Shop now</button>
      </div>

      <div className="offers-grid">
        <div className="offer-card">
          <h3>Buy 1 Get 1 Free</h3>
          <p>Mix and match any eligible products Valid until April 30</p>
          <button className="apply-offer-btn" onClick={() => navigate('/catalogue')}>Apply offer</button>
        </div>
        <div className="offer-card">
          <h3>20% off Wellness products</h3>
          <p>Save on healthcare essentials Valid until May 15</p>
          <button className="shop-now-btn" onClick={() => navigate('/catalogue')}>Shop now</button>
        </div>
        <div className="offer-card">
          <h3>Top Deal Today</h3>
          <p>₹150 off on orders over ₹1000</p>
          <p className="enjoy">Enjoy Instant savings</p>
          <button className="shop-now-btn" onClick={() => navigate('/catalogue')}>Shop now</button>
        </div>
      </div>

      <h3>Special Coupons</h3>
      <div className="coupons-grid">
        <div className="coupon-card">
          <div className="coupon-header">
            <p className="coupon-code">SAVE20</p>
            <span className="discount-badge">20% OFF</span>
          </div>
          <p className="coupon-description">Get 20% off on your order</p>
          <p className="coupon-min-order">Min order: ₹100</p>
          <p className="expiry">Expires in 6 months</p>
          <button className="copy-btn" onClick={() => copyCouponCode('SAVE20')}>Copy code</button>
        </div>
        <div className="coupon-card">
          <div className="coupon-header">
            <p className="coupon-code">SAVE30</p>
            <span className="discount-badge">30% OFF</span>
          </div>
          <p className="coupon-description">Get 30% off on your order</p>
          <p className="coupon-min-order">Min order: ₹200</p>
          <p className="expiry">Expires in 6 months</p>
          <button className="copy-btn" onClick={() => copyCouponCode('SAVE30')}>Copy code</button>
        </div>
        <div className="coupon-card">
          <div className="coupon-header">
            <p className="coupon-code">SAVE15</p>
            <span className="discount-badge">15% OFF</span>
          </div>
          <p className="coupon-description">Get 15% off on your order</p>
          <p className="coupon-min-order">Min order: ₹50</p>
          <p className="expiry">Expires in 6 months</p>
          <button className="copy-btn" onClick={() => copyCouponCode('SAVE15')}>Copy code</button>
        </div>
        <div className="coupon-card">
          <div className="coupon-header">
            <p className="coupon-code">SAVE25</p>
            <span className="discount-badge">25% OFF</span>
          </div>
          <p className="coupon-description">Get 25% off on your order</p>
          <p className="coupon-min-order">Min order: ₹150</p>
          <p className="expiry">Expires in 6 months</p>
          <button className="copy-btn" onClick={() => copyCouponCode('SAVE25')}>Copy code</button>
        </div>
        <div className="coupon-card featured">
          <div className="coupon-header">
            <p className="coupon-code">SAVE50</p>
            <span className="discount-badge special">50% OFF</span>
          </div>
          <p className="coupon-description">Special offer! Get 50% off</p>
          <p className="coupon-min-order">Min order: ₹300</p>
          <p className="expiry">Limited time - 3 months only</p>
          <button className="copy-btn" onClick={() => copyCouponCode('SAVE50')}>Copy code</button>
        </div>
        <div className="coupon-card">
          <div className="coupon-header">
            <p className="coupon-code">FREESHIP</p>
            <span className="discount-badge shipping">FREE SHIPPING</span>
          </div>
          <p className="coupon-description">Get free shipping on your order</p>
          <p className="coupon-min-order">No minimum order</p>
          <p className="expiry">Valid for 1 year</p>
          <button className="copy-btn" onClick={() => copyCouponCode('FREESHIP')}>Copy code</button>
        </div>
      </div>
    </div>
  )
}

export default OffersPage
