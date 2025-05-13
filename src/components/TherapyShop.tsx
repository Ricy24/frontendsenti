import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Users, Star, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import {
  getPricingOptions,
  calculatePrice,
  initiatePurchase,
  initiateCheckout,
  getUserPurchases,
  getUserTherapies,
  PricingOptionsResponse,
  CalculatePriceInput,
  CalculatedPrice,
  InitiatePurchaseInput,
  Purchase,
  Therapy,
} from '@/services/api';
import { debounce } from 'lodash';

const TherapyShop: React.FC = () => {
  const [pricingOptions, setPricingOptions] = useState<PricingOptionsResponse | null>(null);
  const [therapyType, setTherapyType] = useState<string>('');
  const [sessionCount, setSessionCount] = useState<number>(1);
  const [discountCode, setDiscountCode] = useState<string>('');
  const [calculatedPrice, setCalculatedPrice] = useState<CalculatedPrice | null>(null);
  const [userPurchases, setUserPurchases] = useState<Purchase[]>([]);
  const [userTherapies, setUserTherapies] = useState<Therapy[]>([]);
  const [selectedTerapiaId, setSelectedTerapiaId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [pricingResponse, purchasesResponse, therapiesResponse] = await Promise.all([
          getPricingOptions(),
          getUserPurchases(),
          getUserTherapies(),
        ]);

        setPricingOptions(pricingResponse);
        setUserPurchases(purchasesResponse);
        setUserTherapies(therapiesResponse);

        if (pricingResponse.user_therapy_types.length > 0) {
          setTherapyType(pricingResponse.user_therapy_types[0]);
        }
      } catch (err: any) {
        console.error('Error cargando datos:', err);
        setError(err.message || 'Error al cargar los datos de la tienda.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleCalculatePrice = useCallback(async () => {
    if (!therapyType || sessionCount < 1) {
      setError('Por favor, selecciona un tipo de terapia y al menos una sesión.');
      setCalculatedPrice(null);
      setSuccessMessage(null);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const input: CalculatePriceInput = {
        therapy_type: therapyType,
        session_count: sessionCount,
        discount_code: discountCode.trim() || undefined,
      };
      const priceData = await calculatePrice(input);
      setCalculatedPrice(priceData);
      setSuccessMessage(priceData.calculation_message || 'Precio calculado correctamente.');
    } catch (err: any) {
      console.error('Error calculando precio:', err);
      setError(err.message || 'Error al calcular el precio.');
      setCalculatedPrice(null);
    } finally {
      setLoading(false);
    }
  }, [therapyType, sessionCount, discountCode]);

  const debouncedCalculatePrice = useCallback(
    debounce(() => {
      handleCalculatePrice();
    }, 500),
    [handleCalculatePrice]
  );

  useEffect(() => {
    debouncedCalculatePrice();
    return () => {
      debouncedCalculatePrice.cancel();
    };
  }, [therapyType, sessionCount, discountCode, debouncedCalculatePrice]);

  const handlePurchase = async () => {
    if (!therapyType || sessionCount < 1) {
      setError('Por favor, selecciona un tipo de terapia y al menos una sesión.');
      return;
    }

    if (!calculatedPrice) {
      setError('No se ha calculado el precio. Por favor, espera un momento.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const purchaseInput: InitiatePurchaseInput = {
        therapy_type: therapyType,
        session_count: sessionCount,
        terapia_id: selectedTerapiaId || undefined,
        discount_code: discountCode.trim() || undefined,
      };

      const purchaseResponse = await initiatePurchase(purchaseInput);
      const checkoutResponse = await initiateCheckout(purchaseResponse.purchase_id);

      if (checkoutResponse.provider === 'PAYU') {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = checkoutResponse.payu_checkout_url;

        Object.entries(checkoutResponse.payu_checkout_data).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value;
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else if (checkoutResponse.provider === 'MERCADOPAGO') {
        window.location.href = checkoutResponse.checkout_url;
      }
    } catch (err: any) {
      console.error('Error iniciando compra:', err);
      setError(err.message || 'Error al procesar la compra.');
      setLoading(false);
    }
  };

  const totalSessions = userPurchases.reduce((sum, purchase) => {
    return purchase.payment_status === 'completed' ? sum + (purchase.remaining_sessions || 0) : sum;
  }, 0);

  if (loading && !pricingOptions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="text-center p-10 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg">
          <Loader2 className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4" />
          <p className="text-lg font-semibold text-gray-700">Cargando Tienda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-8 border border-gray-200/30">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-7 h-7 text-indigo-600 flex-shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Comprar Sesiones de Terapia</h1>
              <p className="text-indigo-700 text-sm font-medium">
                Selecciona tu plan y agenda tus sesiones
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200/30">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Configura tu Compra</h2>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 p-4 mb-4 text-red-700 bg-red-100/80 rounded-lg border border-red-200"
              >
                <AlertTriangle className="w-5 h-5" />
                <p>{error}</p>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 p-4 mb-4 text-green-700 bg-green-100/80 rounded-lg border border-green-200"
              >
                <CheckCircle className="w-5 h-5" />
                <p>{successMessage}</p>
              </motion.div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Terapia
              </label>
              <select
                value={therapyType}
                onChange={(e) => {
                  setTherapyType(e.target.value);
                }}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading}
              >
                <option value="">Selecciona un tipo</option>
                {pricingOptions?.user_therapy_types.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {therapyType && therapyType !== 'individual' && userTherapies.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Seleccionar Terapia
                </label>
                <select
                  value={selectedTerapiaId || ''}
                  onChange={(e) => {
                    setSelectedTerapiaId(e.target.value ? Number(e.target.value) : null);
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={loading}
                >
                  <option value="">No asociar a una terapia específica</option>
                  {userTherapies
                    .filter((t) => t.tipo === therapyType)
                    .map((therapy) => (
                      <option key={therapy.id} value={therapy.id}>
                        Terapia #{therapy.id} {therapy.nombre_familia ? `(${therapy.nombre_familia})` : ''}
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de Sesiones
              </label>
              <input
                type="number"
                min="1"
                value={sessionCount}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value >= 1) {
                    setSessionCount(value);
                  }
                }}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código de Descuento (Opcional)
              </label>
              <input
                type="text"
                value={discountCode}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^[a-zA-Z0-9]*$/.test(value) || value === '') {
                    setDiscountCode(value);
                  }
                }}
                maxLength={20}
                placeholder="Ingresa tu código"
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading}
              />
            </div>

            {calculatedPrice && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Resumen</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Tipo de Terapia:</span>
                    <span className="font-medium">{calculatedPrice.therapy_type.charAt(0).toUpperCase() + calculatedPrice.therapy_type.slice(1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sesiones:</span>
                    <span className="font-medium">{calculatedPrice.session_count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Precio por Sesión:</span>
                    <span className="font-medium">${Number(calculatedPrice.price_per_session).toLocaleString('es-CO')} COP</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Precio Base:</span>
                    <span className="font-medium">${Number(calculatedPrice.base_price).toLocaleString('es-CO')} COP</span>
                  </div>
                  {calculatedPrice.discount_code_applied && (
                    <>
                      <div className="flex justify-between">
                        <span>Código Aplicado:</span>
                        <span className="font-medium">{calculatedPrice.discount_code_applied}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Descuento ({calculatedPrice.discount_percentage}%):</span>
                        <span className="font-medium text-green-600">
                          -${Number(calculatedPrice.discount_applied_amount).toLocaleString('es-CO')} COP
                        </span>
                      </div>
                    </>
                  )}
                  {calculatedPrice.discount_error_message && (
                    <div className="text-red-600 text-xs">{calculatedPrice.discount_error_message}</div>
                  )}
                  <div className="flex justify-between font-semibold pt-2 border-t border-gray-200">
                    <span>Precio Final:</span>
                    <span>${Number(calculatedPrice.final_price).toLocaleString('es-CO')} COP</span>
                  </div>
                </div>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handlePurchase}
              disabled={loading || !calculatedPrice}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-lg hover:opacity-90 text-sm font-medium shadow flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingCart className="w-5 h-5" />}
              Proceder al Pago
            </motion.button>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200/30">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Tus Compras</h2>
              <div className="flex items-center justify-between p-4 bg-indigo-50/70 rounded-xl mb-4">
                <span className="text-indigo-800 font-medium text-sm">Sesiones Disponibles:</span>
                <span className="text-2xl font-bold text-indigo-600">{totalSessions}</span>
              </div>
              {userPurchases.length === 0 ? (
                <p className="text-gray-500 text-sm">No tienes compras aún.</p>
              ) : (
                <div className="space-y-4">
                  {userPurchases
                    .filter((p) => p.payment_status === 'completed')
                    .map((purchase) => (
                      <div key={purchase.id} className="border-b border-gray-200 pb-2">
                        <p className="text-sm font-medium text-gray-900">
                          {purchase.therapy_type_purchased.charAt(0).toUpperCase() + purchase.therapy_type_purchased.slice(1)}
                        </p>
                        <p className="text-sm text-gray-600">Sesiones: {purchase.purchased_session_count}</p>
                        <p className="text-sm text-gray-600">Restantes: {purchase.remaining_sessions}</p>
                        <p className="text-sm text-gray-600">
                          Total: ${Number(purchase.final_price).toLocaleString('es-CO')} COP
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {userTherapies.length > 0 && (
              <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200/30">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Tus Terapias</h2>
                <div className="space-y-4">
                  {userTherapies.map((therapy) => (
                    <div key={therapy.id} className="border-b border-gray-200 pb-2">
                      <p className="text-sm font-medium text-gray-900">
                        Terapia #{therapy.id} {therapy.nombre_familia ? `(${therapy.nombre_familia})` : ''}
                      </p>
                      <p className="text-sm text-gray-600">
                        Tipo: {therapy.tipo.charAt(0).toUpperCase() + therapy.tipo.slice(1)}
                      </p>
                      <p className="text-sm text-gray-600">Miembros: {therapy.miembros_count}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TherapyShop;