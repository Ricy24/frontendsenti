import React from 'react';

interface PlaceholderPageProps {
  pageName: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ pageName }) => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800">
        {pageName}
      </h1>
      <p className="mt-4 text-gray-600">
        Esta página está en construcción.
      </p>
    </div>
  );
};

export default PlaceholderPage;
