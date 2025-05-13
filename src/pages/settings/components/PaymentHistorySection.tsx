// frontend/src/pages/settings/components/PaymentHistorySection.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CreditCard, FileText, ChevronDown } from 'lucide-react';
import { PaymentRecord } from '@/services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';

interface UserProfile {
  id: number;
  username: string;
  email?: string;
  nombre?: string;
  telefono?: string;
  profile_picture_url?: string;
}

interface PaymentHistorySectionProps {
  paymentHistory: PaymentRecord[];
  userData: UserProfile | null;
  loading: boolean;
}

const PaymentHistorySection: React.FC<PaymentHistorySectionProps> = ({ paymentHistory, userData, loading }) => {
  const [isPaymentSectionOpen, setIsPaymentSectionOpen] = useState(true);

  const togglePaymentSection = () => {
    setIsPaymentSectionOpen((prev) => !prev);
  };

  const generateInvoicePDF = (payment: PaymentRecord) => {
    if (!userData) {
      toast.error('Datos de usuario no disponibles para generar la factura.');
      return;
    }

    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getHeight();
    const margin = 15;
    let yPos = margin + 10;

    const companyName = 'SENTI';
    const companyAddress = 'Bogotá, Colombia';
    const companyContact = 'Email: sentinfo@gmail.com | Tel: +57 3239219404';
    const companyVAT = '-';

    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('FACTURA', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Facturado a:', margin, yPos);
    doc.text('Emitido por:', pageWidth - margin, yPos, { align: 'right' });
    yPos += 5;

    doc.setFont('helvetica', 'normal');
    doc.text(userData.nombre || 'Cliente', margin, yPos);
    doc.text(userData.email, margin, yPos + 4);
    doc.text(companyName, pageWidth - margin, yPos, { align: 'right' });
    doc.text(companyAddress, pageWidth - margin, yPos + 4, { align: 'right' });
    doc.text(companyContact, pageWidth - margin, yPos + 8, { align: 'right' });
    if (companyVAT) {
      doc.text(companyVAT, pageWidth - margin, yPos + 12, { align: 'right' });
    }
    yPos += 15;

    doc.setDrawColor(200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 8;

    doc.setFont('helvetica', 'bold');
    doc.text('Nº Factura:', margin, yPos);
    doc.text('Fecha Emisión:', pageWidth / 2, yPos, { align: 'center' });
    doc.text('Estado:', pageWidth - margin, yPos, { align: 'right' });

    yPos += 5;
    doc.setFont('helvetica', 'normal');
    const formattedDate = new Date(payment.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
    doc.text(payment.transaction_id, margin, yPos);
    doc.text(formattedDate, pageWidth / 2, yPos, { align: 'center' });
    const statusText = payment.status ? payment.status.charAt(0).toUpperCase() + payment.status.slice(1) : 'Desconocido';
    doc.text(statusText, pageWidth - margin, yPos, { align: 'right' });

    yPos += 10;

    const tableColumnStyles = {
      0: { cellWidth: 60 },
      1: { cellWidth: 20 },
      2: { cellWidth: 35 },
      3: { cellWidth: 35 },
    };

    autoTable(doc, {
      startY: yPos,
      head: [['Descripción', 'Cant.', 'P. Unitario', 'Total']],
      body: [[payment.description || 'Servicio contratado', 1, `${Number(payment.amount).toFixed(2)} ${payment.currency}`, `${Number(payment.amount).toFixed(2)} ${payment.currency}`]],
      theme: 'grid',
      headStyles: { fillColor: [220, 220, 220], textColor: [50, 50, 50], fontStyle: 'bold' },
      columnStyles: tableColumnStyles,
      margin: { left: margin, right: margin },
      didDrawPage: (data) => {
        yPos = data.cursor?.y ?? yPos;
      },
    });

    yPos += 10;

    const totalAmount = Number(payment.amount).toFixed(2);
    const vatAmount = (0).toFixed(2);
    const subtotalAmount = totalAmount;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', pageWidth - margin - 50, yPos, { align: 'left' });
    doc.text(`${subtotalAmount} ${payment.currency}`, pageWidth - margin, yPos, { align: 'right' });
    yPos += 6;

    doc.text('IVA (0%):', pageWidth - margin - 50, yPos, { align: 'left' });
    doc.text(`${vatAmount} ${payment.currency}`, pageWidth - margin, yPos, { align: 'right' });
    yPos += 6;

    doc.setLineWidth(0.5);
    doc.line(pageWidth - margin - 50, yPos, pageWidth - margin, yPos);
    yPos += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL:', pageWidth - margin - 50, yPos, { align: 'left' });
    doc.text(`${totalAmount} ${payment.currency}`, pageWidth - margin, yPos, { align: 'right' });
    yPos += 15;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Información de Pago:', margin, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');
    const methodText = payment.method ? payment.method.charAt(0).toUpperCase() + payment.method.slice(1) : 'No especificado';
    let paymentMethodInfo = methodText;
    if (payment.cardLastFour) {
      paymentMethodInfo += ` (Tarjeta terminada en **** ${payment.cardLastFour})`;
    }
    if (payment.provider) {
      paymentMethodInfo += ` via ${payment.provider}`;
    }
    doc.text(`Método: ${paymentMethodInfo}`, margin, yPos);
    doc.text(`ID Transacción: ${payment.transaction_id}`, margin, yPos + 4);
    yPos += 15;

    doc.setFontSize(9);
    doc.setTextColor(150);
    const footerText = `Gracias por su confianza. | ${companyName}`;
    doc.text(footerText, pageWidth / 2, pageHeight - margin, { align: 'center' });

    doc.save(`Factura_${companyName}_${payment.transaction_id}.pdf`);
    toast.success('Factura PDF generada.');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8 md:mb-12">
      <motion.button
        onClick={togglePaymentSection}
        className="w-full text-left p-5 sm:p-6 bg-gradient-to-r from-blue-50 to-indigo-50 hover:bg-opacity-80 transition-all duration-200"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-2 sm:p-3 bg-white/70 backdrop-blur-sm rounded-lg shadow-sm">
              <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-blue-700" />
            </div>
            <div>
              <h2 className="font-semibold text-base sm:text-lg text-blue-800">Historial de Pagos y Facturación</h2>
              <p className="text-sm text-gray-500 hidden sm:block">Consulta tus transacciones y gestiona reembolsos.</p>
            </div>
          </div>
          <motion.div animate={{ rotate: isPaymentSectionOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-5 h-5 text-gray-500" />
          </motion.div>
        </div>
      </motion.button>

      <AnimatePresence initial={false}>
        {isPaymentSectionOpen && (
          <motion.section
            key="payment-content"
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={{
              open: { opacity: 1, height: 'auto' },
              collapsed: { opacity: 0, height: 0 },
            }}
            transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
            className="overflow-hidden"
          >
            <div className="p-5 sm:p-6 border-t border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Tus Pagos</h3>
                <Link to="/dashboard/refunds" className="text-sm text-blue-600 hover:underline font-medium">
                  Gestionar Reembolsos
                </Link>
              </div>
              {loading && !paymentHistory.length ? (
                <p className="text-sm text-gray-500 text-center py-4">Cargando historial de pagos...</p>
              ) : !paymentHistory.length ? (
                <p className="text-sm text-gray-500 text-center py-4">No tienes pagos registrados.</p>
              ) : (
                <div className="space-y-4">
                  {paymentHistory.map((payment) => (
                    <div
                      key={payment.transaction_id}
                      className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-sm sm:text-base text-gray-800">{payment.description || 'Servicio Contratado'}</p>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">
                          {new Date(payment.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                          {payment.provider && ` via ${payment.provider}`}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-600">
                          Método: {payment.method || 'No especificado'}
                          {payment.cardLastFour && ` (**** ${payment.cardLastFour})`}
                        </p>
                        <p className="text-xs sm:text-sm font-medium mt-1">
                          ID: <span className="font-normal text-gray-500">{payment.transaction_id}</span>
                        </p>
                      </div>
                      <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto mt-3 sm:mt-0">
                        <p className="font-bold text-base sm:text-lg text-gray-800">
                          {Number(payment.amount).toFixed(2)} {payment.currency}
                        </p>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                            payment.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : payment.status === 'refunded'
                              ? 'bg-yellow-100 text-yellow-800'
                              : payment.status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {payment.status ? payment.status.charAt(0).toUpperCase() + payment.status.slice(1) : 'Desconocido'}
                        </span>
                        <div className="flex gap-2 mt-2 justify-start sm:justify-end w-full">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => generateInvoicePDF(payment)}
                            className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors text-xs font-medium flex items-center gap-1 disabled:opacity-50"
                            title="Descargar Factura PDF"
                            disabled={loading}
                          >
                            <FileText className="w-3.5 h-3.5" /> Factura
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaymentHistorySection;