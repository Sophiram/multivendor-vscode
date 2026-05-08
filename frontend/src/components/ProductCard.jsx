import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Shield } from 'lucide-react';

const ProductCard = ({ product, onAddToCart }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      // Fallback: add to localStorage cart
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const existingItem = cart.find(item => item.product_id === product.id);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
          product_id: product.id,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || '/placeholder-image.jpg',
          quantity: 1,
          vendor_id: product.vendor?.id || null,
          vendor_name: product.vendor?.user?.name || 'Unknown Vendor',
        });
      }

      localStorage.setItem('cart', JSON.stringify(cart));
      // Show success feedback
      const button = document.activeElement;
      if (button) {
        button.textContent = 'Added!';
        setTimeout(() => {
          button.textContent = 'Add to Cart';
        }, 1000);
      }
    }
  };

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    // Here you would typically call an API to add/remove from wishlist
  };

  const renderStars = (rating = 4.5) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <div key="half" className="relative">
          <Star className="h-4 w-4 text-slate-300" />
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 absolute top-0 left-0" style={{ clipPath: 'inset(0 50% 0 0)' }} />
        </div>
      );
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className="h-4 w-4 text-slate-300" />
      );
    }

    return stars;
  };

  return (
    <div
      className="bg-white shadow-sm rounded-2xl p-4 hover:shadow-xl transition-all duration-300 cursor-pointer group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist();
        }}
        className="absolute top-3 right-3 z-10 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
      >
        <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
      </button>

      <Link to={`/products/${product.id}`}>
        {/* Product Image */}
        <div className="relative overflow-hidden rounded-xl mb-4">
          <img
            src={product.images && product.images[0] ? product.images[0] : '/placeholder-image.jpg'}
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Vendor Badge */}
          {product.vendor && (
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-1">
              <Shield className="h-3 w-3 text-green-600" />
              <span className="text-xs font-medium text-slate-700">Verified Seller</span>
            </div>
          )}

          {/* Quick Add Button - Appears on Hover */}
          {isHovered && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAddToCart();
                }}
                className="bg-primary-600 text-white px-4 py-2 rounded-2xl flex items-center space-x-2 hover:bg-primary-700 transition-colors"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Quick Add</span>
              </button>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          {/* Vendor Info */}
          {product.vendor && (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                Sold by {product.vendor.user.name}
              </span>
            </div>
          )}

          {/* Product Name */}
          <h3 className="text-lg font-semibold text-slate-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              {renderStars(product.average_rating || 4.5)}
            </div>
            <span className="text-sm text-slate-500">
              ({product.review_count || 42})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-slate-900">
              ${product.price}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-sm text-slate-500 line-through">
                ${product.original_price}
              </span>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center justify-between">
            <span className={`text-xs px-2 py-1 rounded-full ${
              product.stock > 10
                ? 'bg-green-100 text-green-700'
                : product.stock > 0
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {product.stock > 10 ? 'In Stock' : product.stock > 0 ? 'Low Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>
      </Link>

      {/* Add to Cart Button - Always Visible */}
      <button
        onClick={(e) => {
          e.preventDefault();
          handleAddToCart();
        }}
        className="w-full mt-4 bg-slate-900 text-white py-3 rounded-2xl hover:bg-slate-800 transition-colors flex items-center justify-center space-x-2"
      >
        <ShoppingCart className="h-4 w-4" />
        <span>Add to Cart</span>
      </button>
    </div>
  );
};

export default ProductCard;