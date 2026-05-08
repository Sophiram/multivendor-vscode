import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCategories } from '../services/api';
import {
  Search,
  ShoppingCart,
  User,
  Store,
  Menu,
  X,
  ChevronDown,
  Heart,
  Package
} from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch categories for mega menu
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}&category=${selectedCategory}`);
    }
  };

  const getCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Bar */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="container mx-auto px-4 py-2">
          <div className="flex justify-between items-center text-sm text-slate-600">
            <div className="flex items-center space-x-4">
              <span>Free shipping on orders over $50</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/help" className="hover:text-primary-600">Help</Link>
              <Link to="/contact" className="hover:text-primary-600">Contact</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Store className="h-8 w-8 text-primary-600" />
            <span className="text-2xl font-bold text-slate-900">MarketPlace</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <div className="relative">
              <button
                onMouseEnter={() => setIsMegaMenuOpen(true)}
                onMouseLeave={() => setIsMegaMenuOpen(false)}
                className="flex items-center space-x-1 text-slate-700 hover:text-primary-600 font-medium"
              >
                <span>Categories</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {/* Mega Menu */}
              {isMegaMenuOpen && (
                <div
                  className="absolute top-full left-0 w-96 bg-white border border-slate-200 rounded-2xl shadow-xl p-6 z-50"
                  onMouseEnter={() => setIsMegaMenuOpen(true)}
                  onMouseLeave={() => setIsMegaMenuOpen(false)}
                >
                  <div className="grid grid-cols-2 gap-4">
                    {categories.slice(0, 8).map(category => (
                      <Link
                        key={category.id}
                        to={`/products?category=${category.id}`}
                        className="flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <Package className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{category.name}</div>
                          <div className="text-sm text-slate-500">Browse products</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <Link
                      to="/products"
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View all categories →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/products" className="text-slate-700 hover:text-primary-600 font-medium">
              Products
            </Link>

            <Link to="/vendors" className="text-slate-700 hover:text-primary-600 font-medium">
              Vendors
            </Link>
          </nav>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <form onSubmit={handleSearch} className="relative">
              <div className="flex">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-3 bg-slate-50 border border-r-0 border-slate-300 rounded-l-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="flex-1 px-4 py-3 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-primary-600 text-white rounded-r-2xl hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 text-slate-600 hover:text-primary-600">
              <Heart className="h-6 w-6" />
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-slate-600 hover:text-primary-600">
              <ShoppingCart className="h-6 w-6" />
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </Link>

            {/* Account Menu */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-2 text-slate-600 hover:text-primary-600">
                  <User className="h-6 w-6" />
                  <span className="hidden md:block font-medium">{user.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </button>

                <div className="absolute right-0 top-full w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <Link to="/profile" className="block px-4 py-2 text-slate-700 hover:bg-slate-50">
                    My Profile
                  </Link>
                  <Link to="/orders" className="block px-4 py-2 text-slate-700 hover:bg-slate-50">
                    My Orders
                  </Link>
                  {user.role === 'vendor' && (
                    <Link to="/vendor/dashboard" className="block px-4 py-2 text-slate-700 hover:bg-slate-50">
                      Vendor Dashboard
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link to="/admin/dashboard" className="block px-4 py-2 text-slate-700 hover:bg-slate-50">
                      Admin Dashboard
                    </Link>
                  )}
                  <hr className="my-2 border-slate-200" />
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-600 hover:text-primary-600 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-2xl hover:bg-primary-700 font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-slate-600"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200">
          <div className="container mx-auto px-4 py-4">
            <nav className="space-y-4">
              <Link to="/products" className="block text-slate-700 hover:text-primary-600 font-medium">
                Products
              </Link>
              <Link to="/vendors" className="block text-slate-700 hover:text-primary-600 font-medium">
                Vendors
              </Link>
              {user ? (
                <>
                  <Link to="/profile" className="block text-slate-700 hover:text-primary-600">
                    My Profile
                  </Link>
                  <Link to="/orders" className="block text-slate-700 hover:text-primary-600">
                    My Orders
                  </Link>
                  {user.role === 'vendor' && (
                    <Link to="/vendor/dashboard" className="block text-slate-700 hover:text-primary-600">
                      Vendor Dashboard
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link to="/admin/dashboard" className="block text-slate-700 hover:text-primary-600">
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left text-slate-700 hover:text-primary-600"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="space-y-2">
                  <Link to="/login" className="block text-slate-700 hover:text-primary-600">
                    Sign In
                  </Link>
                  <Link to="/register" className="block bg-primary-600 text-white px-4 py-2 rounded-2xl text-center">
                    Sign Up
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;