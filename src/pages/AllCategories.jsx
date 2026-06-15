import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import allProducts from '../data/allCategoryProducts.json';
import StarRating from '../components/StarRating';

const INR = '\u20B9';

function AllCategories() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = searchQuery.trim()
    ? allProducts.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allProducts;

  const handleBuy = (product) => {
    navigate(`/all-categories/${product.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Categories</h1>
          <p className="text-sm text-gray-500">Electronics, appliances & more — standard delivery</p>
        </div>
        <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">Amazon All Categories</span>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search electronics, appliances, gadgets..."
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-lg shadow-md p-4 flex flex-col">
            <img src={product.image} alt={product.name} className="w-full h-40 object-cover rounded-lg mb-3" />
            <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{product.name}</h3>
            <StarRating rating={product.rating} />
            <p className="text-xl font-bold text-gray-900 mt-2">{INR}{product.price.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{product.category}</p>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{product.description}</p>
            <div className="mt-auto pt-3">
              <button
                onClick={() => handleBuy(product)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs transition-colors"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllCategories;
