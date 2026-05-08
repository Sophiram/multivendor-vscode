import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import Drawer from '../components/Drawer';
import { getProducts, getCategories } from '../services/api';
import {
  Filter,
  X,
  SlidersHorizontal,
  Star,
  Truck,
  Shield
} from 'lucide-react';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    minPrice: '',
    maxPrice: '',
    vendorRating: '',
    shippingSpeed: '',
    brand: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const params = {};

      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.minPrice) params.min_price = filters.minPrice;
      if (filters.maxPrice) params.max_price = filters.maxPrice;

      try {
        const [productsData, categoriesData] = await Promise.all([
          getProducts(params),
          getCategories(),
        ]);
        setProducts(productsData.data || productsData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Update URL params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      search: '',
      minPrice: '',
      maxPrice: '',
      vendorRating: '',
      shippingSpeed: '',
      brand: '',
    });
    setSearchParams({});
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = !filters.category || product.category_id === parseInt(filters.category);
    const matchesSearch = !filters.search ||
      product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      product.description.toLowerCase().includes(filters.search.toLowerCase());
    const matchesMinPrice = !filters.minPrice || product.price >= parseFloat(filters.minPrice);
    const matchesMaxPrice = !filters.maxPrice || product.price <= parseFloat(filters.maxPrice);
    const matchesRating = !filters.vendorRating || (product.vendor?.rating || 0) >= parseFloat(filters.vendorRating);

    return matchesCategory && matchesSearch && matchesMinPrice && matchesMaxPrice && matchesRating;
  });

  const FilterSidebar = () => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center space-x-2">
          <SlidersHorizontal className="h-5 w-5" />
          <span>Filters</span>
        </h3>
        <button
          onClick={clearFilters}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Clear all
        </button>
      </div>

      <div className="space-y-6">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Price Range
          </label>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-500">Min Price</label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Max Price</label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                placeholder="1000"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Vendor Rating */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Vendor Rating
          </label>
          <div className="space-y-2">
            {[4, 3, 2, 1].map(rating => (
              <label key={rating} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="vendorRating"
                  value={rating}
                  checked={filters.vendorRating === rating.toString()}
                  onChange={(e) => handleFilterChange('vendorRating', e.target.value)}
                  className="text-primary-600 focus:ring-primary-500"
                />
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
                    />
                  ))}
                  <span className="text-sm text-slate-600">& Up</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Shipping Speed */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Shipping Speed
          </label>
          <div className="space-y-2">
            {[
              { value: 'free', label: 'Free Shipping', icon: Truck },
              { value: 'express', label: 'Express (1-2 days)', icon: Truck },
              { value: 'standard', label: 'Standard (3-5 days)', icon: Truck },
            ].map(option => (
              <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="shippingSpeed"
                  value={option.value}
                  checked={filters.shippingSpeed === option.value}
                  onChange={(e) => handleFilterChange('shippingSpeed', e.target.value)}
                  className="text-primary-600 focus:ring-primary-500"
                />
                <option.icon className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Verified Sellers */}
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.verifiedOnly || false}
              onChange={(e) => handleFilterChange('verifiedOnly', e.target.checked)}
              className="text-primary-600 focus:ring-primary-500 rounded"
            />
            <Shield className="h-4 w-4 text-green-600" />
            <span className="text-sm text-slate-700">Verified Sellers Only</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Products</h1>
            <p className="text-slate-600">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
            </p>
          </div>

          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center space-x-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-200"
          >
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </button>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters - Desktop */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <FilterSidebar />
          </div>

          {/* Mobile Filters Drawer */}
          <Drawer
            isOpen={showFilters}
            onClose={() => setShowFilters(false)}
            title="Filters"
            position="right"
            size="md"
          >
            <FilterSidebar />
          </Drawer>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <ProductGridSkeleton />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {filteredProducts.length === 0 && (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Filter className="h-12 w-12 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No products found</h3>
                    <p className="text-slate-600 mb-4">
                      Try adjusting your filters or search terms
                    </p>
                    <button
                      onClick={clearFilters}
                      className="bg-primary-600 text-white px-6 py-3 rounded-2xl hover:bg-primary-700 transition-colors"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;