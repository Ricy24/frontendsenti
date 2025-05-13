// frontend/src/components/PaymentResponsePage.tsx
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, AlertTriangle, Clock, HelpCircle, Home, ShoppingBag, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getUserPurchases } from '../services/api';

type PaymentStatus = 'loading' | 'approved' | 'pending' | 'rejected' | 'error' | 'unknown';

interface Purchase {
  id: number;
  package?: { name: string; session_count: number }; // package es opcional porque no siempre está presente
  therapy_type_purchased: string; // Añadido para mostrar el tipo de terapia
  purchased_session_count: number; // Añadido para consistencia
  remaining_sessions: number;
  payment_status: string; // Añadido para filtrar
}

const PaymentResponsePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<PaymentStatus>('loading');
  const [message, setMessage] = useState<string>('Procesando la respuesta del pago...');
  const [details, setDetails] = useState<{ ref?: string; msg?: string; txId?: string }>({});
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadPurchases = async () => {
      try {
        const fetchedPurchases = await getUserPurchases();
        setPurchases(Array.isArray(fetchedPurchases) ? fetchedPurchases : []);
      } catch (error) {
        console.error('Error fetching user purchases:', error);
      }
    };
    loadPurchases();

    const transactionState = searchParams.get('transactionState') || searchParams.get('polTransactionState');
    const refCode = searchParams.get('referenceCode') || searchParams.get('reference_sale');
    const responseMessage = searchParams.get('message') || searchParams.get('lapResponseCode');
    const transactionId = searchParams.get('transactionId');

    console.debug("Payment Response Params Received:", Object.fromEntries(searchParams.entries()));

    let currentStatus: PaymentStatus = 'unknown';
    let currentMessage = 'No se pudo determinar el estado final del pago.';
    const currentDetails: typeof details = { ref: refCode || undefined, txId: transactionId || undefined };

    if (transactionState) {
      switch (transactionState) {
        case '4':
          currentStatus = 'approved';
          currentMessage = '¡Tu pago ha sido aprobado exitosamente! Ahora puedes agendar tus sesiones.';
          currentDetails.msg = responseMessage || 'Aprobada';
          setTimeout(async () => {
            try {
              const updatedPurchases = await getUserPurchases();
              setPurchases(Array.isArray(updatedPurchases) ? updatedPurchases : []);
              navigate('/dashboard/calendar', { state: { purchaseSuccess: true, updatedPurchases } });
            } catch (error) {
              console.error('Error al actualizar compras tras pago aprobado:', error);
              navigate('/dashboard/calendar', { state: { purchaseSuccess: true } });
            }
          }, 3000);
          break;
        case '7':
          currentStatus = 'pending';
          currentMessage = 'Tu pago está pendiente de confirmación. Te notificaremos cuando se complete.';
          currentDetails.msg = responseMessage || 'Pendiente';
          break;
        case '6':
          currentStatus = 'rejected';
          currentMessage = 'Tu pago fue rechazado. Verifica los datos ingresados o intenta con otro medio de pago.';
          currentDetails.msg = responseMessage || 'Rechazada';
          break;
        case '5':
          currentStatus = 'rejected';
          currentMessage = 'El tiempo para completar el pago ha expirado. Por favor, inicia el proceso de nuevo.';
          currentDetails.msg = responseMessage || 'Expirada';
          break;
        case '104':
          currentStatus = 'error';
          currentMessage = 'Ocurrió un error durante el procesamiento del pago. Por favor, intenta más tarde.';
          currentDetails.msg = responseMessage || 'Error';
          break;
        default:
          currentStatus = 'unknown';
          currentMessage = `El pago finalizó con un estado (${transactionState}). Contacta a soporte si tienes dudas.`;
          currentDetails.msg = responseMessage || `Estado ${transactionState}`;
          console.warn(`Unhandled PayU transactionState: ${transactionState}`);
      }
    } else {
      currentStatus = 'error';
      currentMessage = 'No se recibió un estado claro de la transacción. Contacta a soporte.';
      console.error("PayU response URL did not contain 'transactionState'.");
    }

    setStatus(currentStatus);
    setMessage(currentMessage);
    setDetails(currentDetails);
  }, [searchParams, navigate]);

  const StatusIcon = () => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-20 h-20 text-green-500" />;
      case 'pending': return <Clock className="w-20 h-20 text-yellow-500" />;
      case 'rejected': return <AlertTriangle className="w-20 h-20 text-red-500" />;
      case 'error': return <AlertTriangle className="w-20 h-20 text-red-600" />;
      case 'unknown': return <HelpCircle className="w-20 h-20 text-gray-400" />;
      case 'loading':
      default: return <Loader2 className="w-20 h-20 text-blue-500 animate-spin" />;
    }
  };

  const getTitleColor = () => {
    switch (status) {
      case 'approved': return "text-green-600";
      case 'pending': return "text-yellow-600";
      case 'rejected': return "text-red-600";
      case 'error': return "text-red-700";
      case 'unknown': return "text-gray-500";
      default: return "text-blue-600";
    }
  };

  // Solo sumar sesiones de compras completadas
  const totalSessions = purchases.reduce((sum, p) => {
    return p.payment_status === 'completed' ? sum + (p.remaining_sessions || 0) : sum;
  }, 0);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-blue-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-white p-8 sm:p-10 rounded-xl shadow-2xl max-w-lg w-full text-center border border-gray-200"
      >
        <div className="mb-6 mx-auto w-fit animate-pulse">
          <StatusIcon />
        </div>

        <h1 className={`text-3xl font-bold mb-4 ${getTitleColor()}`}>
          {status === 'loading' ? 'Procesando...' :
           status === 'approved' ? 'Pago Exitoso' :
           status === 'pending' ? 'Pago Pendiente' :
           status === 'rejected' ? 'Pago Rechazado' :
           status === 'error' ? 'Error en Pago' :
           'Estado Desconocido'}
        </h1>

        <p className="text-gray-600 text-base mb-4 leading-relaxed">
          {message}
        </p>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-8 text-sm text-left space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">Sesiones Disponibles:</span>
            <span className="text-indigo-600 font-bold">{totalSessions}</span>
          </div>
          {details.ref && (
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Referencia:</span>
              <span className="font-mono bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs sm:text-sm">
                {details.ref}
              </span>
            </div>
          )}
          {details.txId && (
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">ID Transacción PayU:</span>
              <span className="font-mono bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs sm:text-sm truncate max-w-[150px] sm:max-w-xs">
                {details.txId}
              </span>
            </div>
          )}
          {details.msg && status !== 'approved' && status !== 'loading' && (
            <div className="flex justify-between items-center pt-1 border-t border-gray-200 mt-2">
              <span className="text-gray-500 font-medium">Mensaje PayU:</span>
              <span className="text-gray-600 text-right text-xs sm:text-sm">
                {details.msg}
              </span>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/home"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Home className="w-5 h-5" />
            Ir al Inicio
          </Link>
          <Link
            to="/dashboard/calendar"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <ShoppingBag className="w-5 h-5" />
            Ir al Calendario
          </Link>
        </div>

        {status === 'pending' && (
          <p className='text-xs text-gray-500 mt-6'>
            Recuerda que la confirmación final depende de tu método de pago (ej. Efecty, Baloto, PSE).
          </p>
        )}
        {status === 'rejected' && (
          <p className='text-xs text-gray-500 mt-6'>
            Si el problema persiste, por favor contacta a tu entidad bancaria o a nuestro soporte.
          </p>
        )}
        {status === 'approved' && (
          <p className='text-xs text-gray-500 mt-6'>
            Serás redirigido al calendario en unos segundos...
          </p>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentResponsePage;