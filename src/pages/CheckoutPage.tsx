// src/pages/CheckoutPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getPackages, purchasePackage, getUserPurchases } from '../services/api';

interface Package {
  id: number;
  name: string;
  description: string;
  session_count: number;
  price: number;
}

interface PaymentMethod {
  id: number;
  card_brand: string;
  card_last_four: string;
}

const CheckoutPage: React.FC = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [packagesResponse, paymentMethodsResponse] = await Promise.all([
          getPackages(),
          api.get('/api/pagos/payment-methods/'),
        ]);
        setPackages(packagesResponse);
        setPaymentMethods(paymentMethodsResponse.data);
        if (packagesResponse.length > 0) setSelectedPackageId(packagesResponse[0].id);
        if (paymentMethodsResponse.data.length > 0) setSelectedPaymentMethodId(paymentMethodsResponse.data[0].id);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Error cargando datos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackageId || !selectedPaymentMethodId) {
      setError('Por favor, selecciona un paquete y un método de pago.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await purchasePackage(selectedPackageId, selectedPaymentMethodId);
      navigate('/dashboard/calendar', { state: { purchaseSuccess: true } });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !packages.length) {
    return <div className="text-center p-4">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-100">
            {error}
          </div>
        )}
        <form onSubmit={handlePurchase} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Paquete</label>
            <select
              value={selectedPackageId || ''}
              onChange={(e) => setSelectedPackageId(parseInt(e.target.value))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Selecciona un paquete</option>
              {packages.map(pkg => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} ({pkg.session_count} sesión - ${pkg.price.toLocaleString('es-CO')})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Método de Pago</label>
            <select
              value={selectedPaymentMethodId || ''}
              onChange={(e) => setSelectedPaymentMethodId(parseInt(e.target.value))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Selecciona un método</option>
              {paymentMethods.map(method => (
                <option key={method.id} value={method.id}>
                  {method.card_brand} **** {method.card_last_four}
                </option>
              ))}
            </select>
            {paymentMethods.length === 0 && (
              <p className="text-sm text-gray-500 mt-1">
                No hay métodos de pago. <a href="/dashboard/settings" className="text-indigo-600">Añade uno</a>.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard/calendar')}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Procesando...' : 'Comprar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;