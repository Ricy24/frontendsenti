import React , { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUserPurchases, requestRefundSupport } from "../services/api"; // Quitamos refundPayment
import toast from "react-hot-toast";
import { Mail, Loader2 } from "lucide-react"; // Quitamos CreditCard y Clock
import { motion } from "framer-motion";

interface Purchase {
 id: number;
 package: { name: string; session_count: number };
 terapia?: { id: number; nombre: string; fecha?: string };
 purchase_date: string;
 payment_status: string;
 transaction_id: string;
 amount: number;
 currency: string;
}

const Refunds: React.FC = () => {
 const navigate = useNavigate();
 const [purchases, setPurchases] = useState<Purchase[]>([]);
 const [loading, setLoading] = useState(true);
 const [supportMessage, setSupportMessage] = useState<string>("");
 const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);

 useEffect(() => {
 const token = localStorage.getItem("authToken");
 if (!token) {
 navigate("/auth");
 return;
 }

 const fetchPurchases = async () => {
 setLoading(true);
 try {
 const purchasesData = await getUserPurchases();
 setPurchases(purchasesData);
 } catch (error) {
 toast.error("Error al cargar las compras.");
 if ((error as any).response?.status === 401) {
 localStorage.removeItem("authToken");
 localStorage.removeItem("refreshToken");
 navigate("/auth");
 }
 } finally {
 setLoading(false);
 }
 };

 fetchPurchases();
 }, [navigate]);

 const handleSupportRequest = async (transactionId: string) => {
 if (!supportMessage.trim()) {
 toast.error("Por favor, escribe un mensaje para soporte.");
 return;
 }

 setLoading(true);
 try {
 await requestRefundSupport(transactionId, supportMessage);
 toast.success("Solicitud enviada a soporte. Te contactaremos pronto.");
 setSupportMessage("");
 setSelectedTransaction(null);
 } catch (error: any) {
 toast.error(error.message || "Error al enviar la solicitud a soporte.");
 } finally {
 setLoading(false);
 }
 };

 return (
 <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
 <div className="max-w-4xl mx-auto">
 <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
 <h1 className="text-2xl font-semibold text-gray-800 mb-2">Gestión de Reembolsos</h1>
 <p className="text-gray-500">
 Revisa tus compras y solicita reembolsos. Todas las solicitudes serán procesadas por nuestro equipo de soporte.
 </p>
 </div>

 {loading ? (
 <div className="flex justify-center items-center py-12">
 <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
 </div>
 ) : purchases.length === 0 ? (
 <p className="text-center text-gray-500 py-8">No tienes compras registradas.</p>
 ) : (
 <div className="space-y-6">
 {purchases.map((purchase) => (
 <motion.div
 key={purchase.transaction_id}
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
 >
 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
 <div>
 <h3 className="text-lg font-semibold text-gray-800">
 {purchase.package.name} ({purchase.package.session_count} sesiones)
 </h3>
 {purchase.terapia && (
 <p className="text-sm text-gray-600">
 Terapia: {purchase.terapia.nombre} {purchase.terapia.fecha && `(${new Date(purchase.terapia.fecha).toLocaleDateString()})`}
 </p>
 )}
 <p className="text-sm text-gray-500">
 Fecha de compra: {new Date(purchase.purchase_date).toLocaleDateString()}
 </p>
 <p className="text-sm text-gray-500">ID de transacción: {purchase.transaction_id}</p>
 <p className="text-sm font-medium text-gray-700">
 Monto: {purchase.amount} {purchase.currency}
 </p>
 </div>
 <div className="flex flex-col gap-2 w-full sm:w-auto">
 {purchase.payment_status === "completed" ? (
 <motion.button
 whileHover={{ scale: 1.05 }}
 whileTap={{ scale: 0.95 }}
 onClick={() => setSelectedTransaction(purchase.transaction_id)}
 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
 >
 <Mail className="w-4 h-4" />
 Contactar Soporte
 </motion.button>
 ) : (
 <span
 className={`text-sm font-medium px-3 py-1 rounded-full ${
 purchase.payment_status === 'failed'
 ? 'bg-red-100 text-red-700'
 : purchase.payment_status === 'refunded'
 ? 'bg-yellow-100 text-yellow-700'
 : 'bg-gray-100 text-gray-700'
 }`}
 >
 {purchase.payment_status}
 </span>
 )}
 </div>
 </div>

 {selectedTransaction === purchase.transaction_id && (
 <motion.div
 initial={{ height: 0, opacity: 0 }}
 animate={{ height: "auto", opacity: 1 }}
 exit={{ height: 0, opacity: 0 }}
 className="mt-4 border-t pt-4"
 >
 <textarea
 value={supportMessage}
 onChange={(e) => setSupportMessage(e.target.value)}
 placeholder="Describe tu solicitud de reembolso (motivo, detalles adicionales, etc.)"
 className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
 rows={4}
 />
 <div className="flex gap-2 mt-3">
 <motion.button
 whileHover={{ scale: 1.05 }}
 whileTap={{ scale: 0.95 }}
 onClick={() => handleSupportRequest(purchase.transaction_id)}
 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-1 disabled:opacity-50"
 disabled={loading}
 >
 {loading ? "Enviando..." : "Enviar a Soporte"}
 </motion.button>
 <motion.button
 whileHover={{ scale: 1.05 }}
 whileTap={{ scale: 0.95 }}
 onClick={() => setSelectedTransaction(null)}
 className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
 >
 Cancelar
 </motion.button>
 </div>
 </motion.div>
 )}
 </motion.div>
 ))}
 </div>
 )}
 </div>
 </div>
 );
};

export default Refunds;