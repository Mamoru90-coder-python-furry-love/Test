import { useState, useEffect, useRef } from 'react'
import './App.css'

// Optimized by ShadeFurry. Pure logic, no bloatware.

interface PriceItem {
  id: number
  price: number
  title: string
  features: string[]
  popular?: boolean
}

interface FilterItem {
  id: string
  name: string
  type: 'range' | 'checkbox' | 'radio'
  options?: string[]
  min?: number
  max?: number
}

interface SearchRequestFilter {
  priceRange?: { min: number; max: number }
  features?: string[]
  sortBy?: string
}

const filterData: FilterItem[] = [
  {
    id: 'price',
    name: 'Price Range',
    type: 'range',
    min: 0,
    max: 200
  },
  {
    id: 'features',
    name: 'Features',
    type: 'checkbox',
    options: ['Basic Support', 'Priority Support', '24/7 Support', 'Analytics', 'API Access', 'Unlimited Storage']
  },
  {
    id: 'sort',
    name: 'Sort By',
    type: 'radio',
    options: ['price', 'popularity']
  }
]

const priceData: PriceItem[] = [
  {
    id: 1,
    price: 9,
    title: 'Basic',
    features: ['10 Projects', 'Basic Support', '1GB Storage'],
  },
  {
    id: 2,
    price: 19,
    title: 'Professional',
    features: ['50 Projects', 'Priority Support', '10GB Storage', 'Analytics'],
    popular: true,
  },
  {
    id: 3,
    price: 39,
    title: 'Business',
    features: ['Unlimited Projects', '24/7 Support', '100GB Storage', 'Advanced Analytics', 'API Access'],
  },
  {
    id: 4,
    price: 79,
    title: 'Enterprise',
    features: ['Unlimited Everything', 'Dedicated Support', 'Unlimited Storage', 'Custom Features', 'SLA Guarantee'],
  },
  {
    id: 5,
    price: 149,
    title: 'Custom',
    features: ['Tailored Solution', 'Personal Manager', 'Custom Integration', 'On-premise Option', 'White Label'],
  },
]

function App() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [savedFilters, setSavedFilters] = useState<SearchRequestFilter>({})
  const [tempFilters, setTempFilters] = useState<SearchRequestFilter>(savedFilters)
  const [showConfirm, setShowConfirm] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  const openModal = () => {
    setTempFilters(savedFilters)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setShowConfirm(false)
  }

  const applyFilters = () => {
    setShowConfirm(true)
  }

  const confirmApply = () => {
    setSavedFilters(tempFilters)
    closeModal()
  }

  const cancelApply = () => {
    setShowConfirm(false)
  }

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const handleScroll = () => {
      const containerRect = container.getBoundingClientRect()
      const containerCenter = containerRect.left + containerRect.width / 2

      let closestIndex = 0
      let closestDistance = Infinity

      cardRefs.current.forEach((card, index) => {
        if (!card) return
        const cardRect = card.getBoundingClientRect()
        const cardCenter = cardRect.left + cardRect.width / 2
        const distance = Math.abs(cardCenter - containerCenter)
        
        if (distance < closestDistance) {
          closestDistance = distance
          closestIndex = index
        }
      })

      setActiveIndex(closestIndex)
    }

    container.addEventListener('scroll', handleScroll)
    handleScroll() // Initial check

    return () => container.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToCard = (index: number) => {
    const card = cardRefs.current[index]
    if (!card || !scrollContainerRef.current) return

    const containerRect = scrollContainerRef.current.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()
    
    const scrollLeft = cardRect.left - containerRect.left - (containerRect.width - cardRect.width) / 2
    scrollContainerRef.current.scrollLeft += scrollLeft
  }

  return (
    <div className="app">
      <div className="price-slider">
        <h1 className="title">Pricing Plans</h1>
        
        <button 
          onClick={openModal}
          className="mb-8 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Open Filters
        </button>
        
        <div className="scroll-container" ref={scrollContainerRef}>
          {/* Spacer for first card to be centered */}
          <div className="spacer" />
          
          {priceData.map((item, index) => (
            <div
              key={item.id}
              ref={el => { cardRefs.current[index] = el }}
              className={`price-card ${index === activeIndex ? 'active' : ''}`}
            >
              {item.popular && <div className="popular-badge">Most Popular</div>}
              <h3 className="card-title">{item.title}</h3>
              <div className="price">
                <span className="currency">$</span>
                <span className="amount">{item.price}</span>
                <span className="period">/month</span>
              </div>
              <ul className="features">
                {item.features.map((feature, i) => (
                  <li key={i} className="feature-item">
                    <span className="check-icon">+</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <button className={`select-button ${item.popular ? 'popular' : ''}`}>
                Select Plan
              </button>
            </div>
          ))}
          
          {/* Spacer for last card to be centered */}
          <div className="spacer" />
        </div>

        <div className="indicators">
          {priceData.map((_, index) => (
            <button
              key={index}
              className={`indicator ${index === activeIndex ? 'active' : ''}`}
              onClick={() => scrollToCard(index)}
            />
          ))}
        </div>
      </div>
      
      {/* WWT Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold">Filter Options</h2>
              <button 
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6">
              {filterData.map(filter => (
                <div key={filter.id} className="mb-6">
                  <h3 className="text-lg font-medium mb-4">{filter.name}</h3>
                  
                  {filter.type === 'range' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Min: ${tempFilters.priceRange?.min || 0}
                        </label>
                        <input
                          type="range"
                          min={filter.min}
                          max={filter.max}
                          value={tempFilters.priceRange?.min || 0}
                          onChange={(e) => setTempFilters({
                            ...tempFilters,
                            priceRange: { ...tempFilters.priceRange, min: Number(e.target.value) }
                          })}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Max: ${tempFilters.priceRange?.max || 200}
                        </label>
                        <input
                          type="range"
                          min={filter.min}
                          max={filter.max}
                          value={tempFilters.priceRange?.max || 200}
                          onChange={(e) => setTempFilters({
                            ...tempFilters,
                            priceRange: { ...tempFilters.priceRange, max: Number(e.target.value) }
                          })}
                          className="w-full"
                        />
                      </div>
                    </div>
                  )}
                  
                  {filter.type === 'checkbox' && (
                    <div className="grid grid-cols-2 gap-3">
                      {filter.options?.map(option => (
                        <label key={option} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tempFilters.features?.includes(option) || false}
                            onChange={(e) => {
                              const features = tempFilters.features || []
                              if (e.target.checked) {
                                setTempFilters({ ...tempFilters, features: [...features, option] })
                              } else {
                                setTempFilters({ ...tempFilters, features: features.filter(f => f !== option) })
                              }
                            }}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  
                  {filter.type === 'radio' && (
                    <div className="space-y-3">
                      {filter.options?.map(option => (
                        <label key={option} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            name={filter.id}
                            value={option}
                            checked={tempFilters.sortBy === option}
                            onChange={(e) => setTempFilters({ ...tempFilters, sortBy: e.target.value })}
                            className="border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={applyFilters}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold">Confirm Changes</h2>
              <button 
                onClick={cancelApply}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-gray-700 mb-4">Are you sure you want to apply these filter changes?</p>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40">
                {JSON.stringify(tempFilters, null, 2)}
              </pre>
            </div>

            <div className="flex gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={cancelApply}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmApply}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
      
      <footer className="footer">
        Optimized by ShadeFurry. Pure logic, no bloatware
      </footer>
    </div>
  )
}

export default App
