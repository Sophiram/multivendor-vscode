import React from 'react';

const ProductCardSkeleton = () => {
  return (
    <div className="bg-white shadow-sm rounded-2xl p-4 animate-pulse">
      <div className="w-full h-48 bg-slate-200 rounded-xl mb-4"></div>
      <div className="h-4 bg-slate-200 rounded mb-2"></div>
      <div className="h-3 bg-slate-200 rounded mb-2 w-3/4"></div>
      <div className="h-6 bg-slate-200 rounded mb-4 w-1/2"></div>
      <div className="h-10 bg-slate-200 rounded-2xl"></div>
    </div>
  );
};

const ProductGridSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};

export { ProductCardSkeleton, ProductGridSkeleton };