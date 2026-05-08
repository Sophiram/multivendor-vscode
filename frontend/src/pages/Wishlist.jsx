import React, { useEffect, useState } from 'react';
import { getWishlist } from '../services/api';

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const data = await getWishlist();
        setItems(data.data || data || []);
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, []);

  return (
    <div className="container mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Wishlist</h1>
        <p className="text-gray-600 mt-2">Your saved favorites are shown here.</p>
      </div>

      {loading ? (
        <div className="text-center">Loading wishlist...</div>
      ) : items.length === 0 ? (
        <div className="text-center text-gray-600">Your wishlist is empty.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="border rounded-3xl p-6 shadow-sm hover:shadow-md transition">
              <div className="text-xl font-semibold text-slate-900">{item.name || item.product_name || 'Product'}</div>
              <div className="text-sm text-slate-600 mt-2">{item.description || item.product_description || 'Saved item details.'}</div>
              <div className="mt-4 text-slate-500">Price: ${item.price ?? item.product_price ?? 'N/A'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
