/**
 * Default system categories with icons, colors, and keyword mappings
 * for rule-based automatic transaction categorization.
 */
const DEFAULT_CATEGORIES = [
  {
    name: 'Food & Dining',
    type: 'EXPENSE',
    icon: 'utensils',
    color: '#FF6B6B',
    keywords: [
      'restaurant', 'cafe', 'coffee', 'starbucks', 'mcdonalds', 'kfc', 'subway',
      'burger', 'pizza', 'dominos', 'diner', 'bistro', 'food', 'bakery', 'bar',
      'swiggy', 'zomato', 'ubereats', 'doordash', 'grubhub', 'dining', 'takeout',
      'chipotle', 'taco', 'wendys', 'panera', 'dunkin'
    ]
  },
  {
    name: 'Groceries',
    type: 'EXPENSE',
    icon: 'shopping-cart',
    color: '#4ECDC4',
    keywords: [
      'supermarket', 'grocery', 'walmart', 'target', 'kroger', 'whole foods',
      'trader joes', 'aldi', 'costco', 'safeway', 'sprouts', 'mart', 'instacart',
      'convenience store', 'produce', 'meat market', 'blinkit', 'zepto', 'bigbasket'
    ]
  },
  {
    name: 'Transportation',
    type: 'EXPENSE',
    icon: 'car',
    color: '#45B7D1',
    keywords: [
      'uber', 'lyft', 'taxi', 'cab', 'ola', 'gas', 'fuel', 'petrol', 'diesel',
      'shell', 'chevron', 'exxon', 'bp', 'mobil', 'metro', 'subway transit',
      'bus', 'train', 'parking', 'toll', 'rail', 'transit', 'airline', 'flight'
    ]
  },
  {
    name: 'Shopping & Retail',
    type: 'EXPENSE',
    icon: 'shopping-bag',
    color: '#FFA07A',
    keywords: [
      'amazon', 'ebay', 'walmart.com', 'aliexpress', 'best buy', 'target store',
      'clothing', 'apparel', 'shoes', 'electronics', 'furniture', 'home depot',
      'ikea', 'zara', 'h&m', 'nike', 'apple store', 'mall', 'boutique', 'etsy'
    ]
  },
  {
    name: 'Housing & Rent',
    type: 'EXPENSE',
    icon: 'home',
    color: '#96CEB4',
    keywords: [
      'rent', 'mortgage', 'landlord', 'realty', 'property', 'apartment',
      'maintenance fee', 'hoa', 'repairs', 'plumber', 'electrician', 'hardware'
    ]
  },
  {
    name: 'Utilities & Bills',
    type: 'EXPENSE',
    icon: 'bolt',
    color: '#FFE66D',
    keywords: [
      'electricity', 'electric', 'water bill', 'gas bill', 'internet', 'wifi',
      'broadband', 'at&t', 'verizon', 't-mobile', 'comcast', 'xfinity',
      'trash', 'sewer', 'utility', 'energy', 'power company', 'cable tv'
    ]
  },
  {
    name: 'Entertainment & Subscriptions',
    type: 'EXPENSE',
    icon: 'film',
    color: '#D4A5A5',
    keywords: [
      'netflix', 'spotify', 'hulu', 'disney+', 'apple music', 'youtube premium',
      'prime video', 'cinema', 'movie', 'amc', 'theatre', 'gaming', 'steam',
      'playstation', 'xbox', 'nintendo', 'ticketmaster', 'concert', 'event'
    ]
  },
  {
    name: 'Health & Fitness',
    type: 'EXPENSE',
    icon: 'heartbeat',
    color: '#FF8ED4',
    keywords: [
      'pharmacy', 'cvs', 'walgreens', 'doctor', 'hospital', 'clinic', 'dentist',
      'dental', 'gym', 'fitness', 'workout', 'yoga', 'medicine', 'prescription',
      'health insurance', 'optometry', 'vision care'
    ]
  },
  {
    name: 'Personal Care',
    type: 'EXPENSE',
    icon: 'smile',
    color: '#B5EAD7',
    keywords: [
      'barber', 'salon', 'haircut', 'spa', 'cosmetics', 'sephora', 'ulta',
      'skincare', 'massage', 'nails', 'beauty'
    ]
  },
  {
    name: 'Education & Learning',
    type: 'EXPENSE',
    icon: 'book',
    color: '#C7CEEA',
    keywords: [
      'tuition', 'school', 'university', 'college', 'udemy', 'coursera', 'books',
      'textbook', 'course', 'training', 'kindle books', 'audible'
    ]
  },
  {
    name: 'Financial & Insurance',
    type: 'EXPENSE',
    icon: 'shield-alt',
    color: '#E2F0CB',
    keywords: [
      'bank fee', 'interest', 'loan payment', 'credit card payment', 'insurance',
      'life insurance', 'auto insurance', 'geico', 'progressive', 'state farm',
      'investment fee', 'tax', 'irs'
    ]
  },
  {
    name: 'Salary & Wages',
    type: 'INCOME',
    icon: 'wallet',
    color: '#2ECC71',
    keywords: [
      'payroll', 'salary', 'direct deposit', 'wage', 'employer', 'paycheck', 'bonus'
    ]
  },
  {
    name: 'Freelance & Business',
    type: 'INCOME',
    icon: 'briefcase',
    color: '#3498DB',
    keywords: [
      'client payment', 'upwork', 'fiverr', 'stripe payout', 'invoice', 'consulting',
      'freelance', 'contract work'
    ]
  },
  {
    name: 'Investments & Dividends',
    type: 'INCOME',
    icon: 'chart-line',
    color: '#9B59B6',
    keywords: [
      'dividend', 'interest earned', 'capital gain', 'robinhood', 'vanguard',
      'fidelity', 'crypto payout', 'staking'
    ]
  },
  {
    name: 'Other Expense',
    type: 'EXPENSE',
    icon: 'question-circle',
    color: '#BDC3C7',
    keywords: ['miscellaneous', 'other', 'general', 'atm withdrawal', 'cash']
  },
  {
    name: 'Other Income',
    type: 'INCOME',
    icon: 'coins',
    color: '#1ABC9C',
    keywords: ['gift', 'refund', 'cashback', 'reimbursement', 'reward']
  }
];

module.exports = {
  DEFAULT_CATEGORIES
};
