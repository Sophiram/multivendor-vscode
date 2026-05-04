import React from 'react';

const ProductCard = ({ product }) => {
  return (
    <div className="bg-white shadow-md rounded-lg p-4">
      <img src={product.images[0]} alt={product.name} className="w-full h-48 object-cover mb-4" />
      <h3 className="text-lg font-semibold">{product.name}</h3>
      <p className="text-gray-600">{product.description}</p>
      <p className="text-xl font-bold mt-2">${product.price}</p>
      <button className="bg-blue-600 text-white px-4 py-2 mt-4 rounded">Add to Cart</button>
    </div>
  );
};

export default ProductCard;