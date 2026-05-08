import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getVendors } from '../services/api';

const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const data = await getVendors();
        setVendors(data.data || data || []);
      } catch (error) {
        console.error('Error fetching vendors:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, []);

  return (
    <div className="container mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Vendors</h1>
        <p className="text-gray-600 mt-2">Browse our marketplace vendors and explore their products.</p>
      </div>

      {loading ? (
        <div className="text-center">Loading vendors...</div>
      ) : vendors.length === 0 ? (
        <div className="text-center text-gray-600">No vendors found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((vendor) => (
            <div key={vendor.id} className="border rounded-3xl p-6 shadow-sm hover:shadow-md transition">
              <div className="text-xl font-semibold text-slate-900">{vendor.name}</div>
              <div className="text-sm text-slate-600 mt-2">{vendor.description || 'A trusted marketplace vendor.'}</div>
              <div className="mt-4 text-slate-500">Products: {vendor.products_count ?? 'N/A'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Vendors;
