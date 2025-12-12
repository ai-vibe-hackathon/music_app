import { useState } from 'react'
import './Subscription.scss'

function Subscription() {
  const [billingCycle, setBillingCycle] = useState('monthly') // 'monthly' or 'yearly'
  const [currentTier, setCurrentTier] = useState('free') // User's current tier

  const tiers = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      billingText: 'Forever free',
      description: 'Perfect for casual music lovers',
      features: [
        'Access to basic playlists',
        'Play rhythm game with ads',
        'Play dino game with ads',
        'Standard audio quality',
        'Limited song uploads',
        'Community playlists access'
      ],
      limitations: [
        'Ads between games',
        'Max 10 custom playlists',
        'Standard quality only'
      ],
      buttonText: 'Current Plan',
      isPopular: false,
      gradient: 'linear-gradient(135deg, #4B5563 0%, #374151 100%)'
    },
    {
      id: 'premium',
      name: 'Premium',
      price: billingCycle === 'monthly' ? 9.99 : 99.99,
      billingText: billingCycle === 'monthly' ? 'per month' : 'per year',
      yearlyDiscount: billingCycle === 'yearly' ? 'Save $20/year' : null,
      description: 'Unlock the full Opheleon experience',
      features: [
        'Ad-free gaming experience',
        'Unlimited custom playlists',
        'High-quality audio streaming',
        'Exclusive premium playlists',
        'Advanced game statistics',
        'Custom themes and avatars',
        'Priority customer support',
        'Early access to new features',
        'Downloadable playlists',
        'Cross-device sync'
      ],
      limitations: [],
      buttonText: currentTier === 'premium' ? 'Current Plan' : 'Upgrade to Premium',
      isPopular: true,
      gradient: 'linear-gradient(135deg, #10B981 0%, #6EE7B7 100%)'
    }
  ]

  const handleSubscribe = (tierId) => {
    if (tierId === currentTier) return

    if (tierId === 'premium') {
      alert('Payment integration coming soon!')
      // TODO: Integrate payment system (Stripe, PayPal, etc.)
    } else {
      alert('Downgrade to free tier?')
      // TODO: Handle downgrade logic
    }
  }

  return (
    <div className="subscription-container">
      <div className="subscription-header">
        <h1 className="subscription-title">Choose Your Plan</h1>
        <p className="subscription-subtitle">
          Unlock premium features and enjoy an ad-free experience
        </p>

        {/* Billing Cycle Toggle */}
        <div className="billing-toggle">
          <button
            className={`billing-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('monthly')}
          >
            Monthly
          </button>
          <button
            className={`billing-btn ${billingCycle === 'yearly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('yearly')}
          >
            Yearly
            <span className="savings-badge">Save 17%</span>
          </button>
        </div>
      </div>

      <div className="tiers-grid">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={`tier-card ${tier.isPopular ? 'popular' : ''} ${currentTier === tier.id ? 'current' : ''}`}
          >
            {tier.isPopular && (
              <div className="popular-badge">
                Most Popular
              </div>
            )}

            <div className="tier-header">
              <h2 className="tier-name">{tier.name}</h2>
              <div className="tier-price">
                <span className="price-currency">$</span>
                <span className="price-amount">
                  {tier.price.toFixed(2)}
                </span>
                <span className="price-billing">{tier.billingText}</span>
              </div>
              {tier.yearlyDiscount && (
                <span className="yearly-discount">{tier.yearlyDiscount}</span>
              )}
              <p className="tier-description">{tier.description}</p>
            </div>

            <div className="tier-features">
              <h3 className="features-title">Features</h3>
              <ul className="features-list">
                {tier.features.map((feature, index) => (
                  <li key={index} className="feature-item">
                    <svg className="check-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>

              {tier.limitations.length > 0 && (
                <>
                  <h3 className="limitations-title">Limitations</h3>
                  <ul className="limitations-list">
                    {tier.limitations.map((limitation, index) => (
                      <li key={index} className="limitation-item">
                        <svg className="cross-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                        {limitation}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <button
              className={`tier-btn ${currentTier === tier.id ? 'current' : ''}`}
              onClick={() => handleSubscribe(tier.id)}
              disabled={currentTier === tier.id}
              style={{
                background: tier.isPopular ? tier.gradient : 'transparent'
              }}
            >
              {tier.buttonText}
            </button>
          </div>
        ))}
      </div>

      <div className="subscription-faq">
        <h2 className="faq-title">Frequently Asked Questions</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h3 className="faq-question">Can I cancel anytime?</h3>
            <p className="faq-answer">
              Yes! You can cancel your subscription at any time. Your premium features will remain active until the end of your billing period.
            </p>
          </div>
          <div className="faq-item">
            <h3 className="faq-question">What payment methods do you accept?</h3>
            <p className="faq-answer">
              We accept all major credit cards, debit cards, and PayPal for your convenience.
            </p>
          </div>
          <div className="faq-item">
            <h3 className="faq-question">Can I switch between plans?</h3>
            <p className="faq-answer">
              Absolutely! You can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.
            </p>
          </div>
          <div className="faq-item">
            <h3 className="faq-question">Is there a free trial?</h3>
            <p className="faq-answer">
              New users get a 14-day free trial of Premium to experience all the features. No credit card required!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Subscription
