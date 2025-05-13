import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom"; // Añadimos Link
import {
  fetchUserProfile,
  updateUserProfile,
  updatePassword,
  updateNotificationPreferences,
  deleteAccount,
  inviteFriend,
  fetchUserRewards,
  fetchInvitedUsers,
  getPaymentHistory,
  refundPayment,
} from "../services/api";
import toast from "react-hot-toast";
import { useUser } from "../context/UserContext";
import { Clipboard, User, Star, Lock, Bell, Users, ChevronDown, ChevronUp, LogOut, Trash, CreditCard, FileText, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Define types
interface PaymentRecord {
  transaction_id: string;
  description?: string;
  created_at: string;
  amount: number | string;
  currency: string;
  method?: string;
  cardLastFour?: string;
  status?: 'completed' | 'failed' | 'pending' | 'refunded' | string;
  provider?: string;
}

interface RewardRecord {
  id: number | string;
  description: string;
  awarded_at: string;
  points: number | string;
}

interface InvitedUserRecord {
  id: number | string;
  email: string;
  joined_at?: string;
  status: 'pending' | 'accepted' | string;
}

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { userData, setUserData, refreshUserData } = useUser();

  // States
  const [editMode, setEditMode] = useState(false);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelephone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notificationPrefs, setNotificationPrefs] = useState({
    emailNotifications: true,
    pushNotifications: false,
  });
  const [inviteLink, setInviteLink] = useState("");
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<InvitedUserRecord[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [openSection, setOpenSection] = useState<string | null>("profile");
  const [isPaymentSectionOpen, setIsPaymentSectionOpen] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);

  const settingSections = [
    { id: "profile", title: "Perfil y Cuenta", icon: User, description: "Gestiona tu información personal", color: "from-gray-50 to-stone-50", textColor: "text-gray-700" },
    { id: "security", title: "Seguridad", icon: Lock, description: "Contraseña y acceso", color: "from-gray-50 to-slate-50", textColor: "text-gray-700" },
    { id: "notifications", title: "Notificaciones", icon: Bell, description: "Configura tus alertas", color: "from-stone-50 to-gray-50", textColor: "text-gray-700" },
  ];

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem("authToken");
    if (!token) {
      navigate("/auth");
      return;
    }

    try {
      const promises = [
        fetchUserProfile(),
        fetchUserRewards(),
        fetchInvitedUsers(),
        getPaymentHistory(),
      ];
      const [profileData, rewardsData, invitedUsersData, paymentHistoryData] = await Promise.all(promises);

      setUserData(profileData);
      setNombre(profileData.nombre || "");
      setTelephone(profileData.telefono || "");
      setNotificationPrefs({
        emailNotifications: profileData.email_notifications ?? true,
        pushNotifications: profileData.push_notifications ?? false,
      });
      setRewards(rewardsData?.data || []);
      setInvitedUsers(invitedUsersData?.data || []);
      setPaymentHistory(paymentHistoryData || []);
    } catch (error: any) {
      console.error("Error al cargar datos:", error);
      const errorMessage = error.response?.data?.detail || error.message || "Error al cargar datos";
      toast.error(errorMessage);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("refreshToken");
        setUserData(null);
        navigate("/auth");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, setUserData]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Handlers
  const toggleAccordionSection = (sectionId: string) => {
    setOpenSection(prevOpenSection => (prevOpenSection === sectionId ? null : sectionId));
  };

  const togglePaymentSection = () => {
    setIsPaymentSectionOpen(prev => !prev);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      toast.error("El nombre es obligatorio.");
      return;
    }
    setLoading(true);
    try {
      await updateUserProfile({ nombre, telefono });
      await refreshUserData();
      setEditMode(false);
      toast.success("Perfil actualizado con éxito.");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al actualizar el perfil.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast.error("La nueva contraseña no puede estar vacía.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setLoading(true);
    try {
      await updatePassword(password);
      toast.success("Contraseña actualizada con éxito.");
      setPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al actualizar la contraseña.");
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationPrefsChange = async () => {
    setLoading(true);
    try {
      await updateNotificationPreferences(notificationPrefs);
      setUserData((prev) =>
        prev
          ? {
              ...prev,
              email_notifications: notificationPrefs.emailNotifications,
              push_notifications: notificationPrefs.pushNotifications,
            }
          : null
      );
      toast.success("Preferencias de notificaciones actualizadas.");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al actualizar preferencias.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setLoading(true);
    try {
      localStorage.removeItem("authToken");
      localStorage.removeItem("refreshToken");
      setUserData(null);
      toast.success("Sesión cerrada exitosamente.");
      navigate("/auth");
    } catch (error) {
      toast.error("Error al cerrar sesión.");
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      await deleteAccount();
      localStorage.removeItem("authToken");
      localStorage.removeItem("refreshToken");
      setUserData(null);
      toast.success("Cuenta eliminada con éxito.");
      navigate("/auth");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al eliminar la cuenta.");
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleGenerateInviteLink = async () => {
    setLoading(true);
    try {
      const response = await inviteFriend();
      const link = response?.data?.invite_link || response?.invite_link;
      if (link) {
        setInviteLink(link);
        toast.success("Enlace de invitación generado.");
      } else {
        throw new Error("No se recibió el enlace de invitación.");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al generar el enlace.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => toast.success("Enlace copiado al portapapeles."))
      .catch(err => {
        console.error("Error al copiar:", err);
        toast.error("No se pudo copiar el enlace.");
      });
  };

  const generateInvoicePDF = (payment: PaymentRecord) => {
    if (!userData) {
      toast.error("Datos de usuario no disponibles para generar la factura.");
      return;
    }

    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getHeight();
    const margin = 15;
    let yPos = margin + 10;

    const companyName = "SENTI";
    const companyAddress = "Bogotá, Colombia";
    const companyContact = "Email: sentinfo@gmail.com | Tel: +57 3239219404";
    const companyVAT = "-";

    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("FACTURA", pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Facturado a:", margin, yPos);
    doc.text("Emitido por:", pageWidth - margin, yPos, { align: 'right' });
    yPos += 5;

    doc.setFont("helvetica", "normal");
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

    doc.setFont("helvetica", "bold");
    doc.text("Nº Factura:", margin, yPos);
    doc.text("Fecha Emisión:", pageWidth / 2, yPos, { align: 'center' });
    doc.text("Estado:", pageWidth - margin, yPos, { align: 'right' });

    yPos += 5;
    doc.setFont("helvetica", "normal");
    const formattedDate = new Date(payment.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
    doc.text(payment.transaction_id, margin, yPos);
    doc.text(formattedDate, pageWidth / 2, yPos, { align: 'center' });
    const statusText = payment.status ? payment.status.charAt(0).toUpperCase() + payment.status.slice(1) : "Desconocido";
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
      body: [
        [
          payment.description || 'Servicio contratado',
          1,
          `${Number(payment.amount).toFixed(2)} ${payment.currency}`,
          `${Number(payment.amount).toFixed(2)} ${payment.currency}`
        ]
      ],
      theme: 'grid',
      headStyles: { fillColor: [220, 220, 220], textColor: [50, 50, 50], fontStyle: 'bold' },
      columnStyles: tableColumnStyles,
      margin: { left: margin, right: margin },
      didDrawPage: (data) => {
        yPos = data.cursor?.y ?? yPos;
      }
    });

    yPos += 10;

    const totalAmount = Number(payment.amount).toFixed(2);
    const vatAmount = (0).toFixed(2);
    const subtotalAmount = totalAmount;

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Subtotal:", pageWidth - margin - 50, yPos, { align: 'left' });
    doc.text(`${subtotalAmount} ${payment.currency}`, pageWidth - margin, yPos, { align: 'right' });
    yPos += 6;

    doc.text("IVA (0%):", pageWidth - margin - 50, yPos, { align: 'left' });
    doc.text(`${vatAmount} ${payment.currency}`, pageWidth - margin, yPos, { align: 'right' });
    yPos += 6;

    doc.setLineWidth(0.5);
    doc.line(pageWidth - margin - 50, yPos, pageWidth - margin, yPos);
    yPos += 6;

    doc.setFont("helvetica", "bold");
    doc.text("TOTAL:", pageWidth - margin - 50, yPos, { align: 'left' });
    doc.text(`${totalAmount} ${payment.currency}`, pageWidth - margin, yPos, { align: 'right' });
    yPos += 15;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Información de Pago:", margin, yPos);
    yPos += 5;
    doc.setFont("helvetica", "normal");
    const methodText = payment.method ? payment.method.charAt(0).toUpperCase() + payment.method.slice(1) : "No especificado";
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
    toast.success("Factura PDF generada.");
  };

  // Render
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-stone-50 to-slate-50 py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm mb-8 md:mb-12 overflow-hidden border border-gray-100">
          <div className="px-6 py-6 sm:px-8 sm:py-8">
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-1">Configuración de Cuenta</h1>
            <p className="text-base text-gray-500">Administra tu perfil, seguridad, notificaciones y pagos.</p>
          </div>
        </div>

        {/* Comunidad y Recompensas */}
        <div className="mb-8 md:mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-blue-50 rounded-xl">
                  <Users className="w-6 h-6 text-blue-700" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">Comunidad y Recompensas</h2>
                  <p className="text-gray-500">Invita amigos y revisa tus logros.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                  <p className="text-sm font-medium text-blue-800">Usuarios Invitados</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">{invitedUsers.length}</p>
                </div>
                <div className="bg-green-50/50 rounded-xl p-4 border border-green-100">
                  <p className="text-sm font-medium text-green-800">Recompensas Obtenidas</p>
                  <p className="text-2xl font-bold text-green-900 mt-1">{rewards.length}</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: "#e0f2fe" }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGenerateInviteLink}
                className="w-full bg-blue-50 text-blue-700 rounded-xl py-3 font-medium transition-colors flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-300"
                disabled={loading}
              >
                <Users className="w-5 h-5" />
                {inviteLink ? 'Generar Nuevo Enlace' : 'Obtener Enlace de Invitación'}
              </motion.button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              {inviteLink && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Tu Enlace de Invitación</h3>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={inviteLink}
                      readOnly
                      className="flex-1 p-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-600 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05, rotate: 3 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => copyToClipboard(inviteLink)}
                      className="p-3 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors"
                      title="Copiar enlace"
                    >
                      <Clipboard className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Recompensas Recientes</h3>
                {loading && !rewards.length ? (
                  <p className="text-sm text-gray-500">Cargando recompensas...</p>
                ) : !rewards.length ? (
                  <p className="text-sm text-gray-500">Aún no tienes recompensas.</p>
                ) : (
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {rewards.slice(0, 5).map((reward) => (
                      <div
                        key={reward.id}
                        className="flex items-center justify-between p-3 bg-green-50/60 rounded-xl border border-green-100"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Star className="w-4 h-4 text-green-700" />
                          </div>
                          <div>
                            <p className="font-medium text-sm text-green-900">{reward.description}</p>
                            <p className="text-xs text-green-700">
                              {new Date(reward.awarded_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-green-800 whitespace-nowrap ml-2">
                          {reward.points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Secciones de Configuración */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 md:mb-12">
          {settingSections.map((section) => (
            <div key={section.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <motion.button
                onClick={() => toggleAccordionSection(section.id)}
                className={`w-full text-left p-5 sm:p-6 bg-gradient-to-r ${section.color} hover:bg-opacity-80 transition-all duration-200`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2 sm:p-3 bg-white/70 backdrop-blur-sm rounded-lg shadow-sm">
                      <section.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${section.textColor}`} />
                    </div>
                    <div>
                      <h3 className={`font-semibold text-base sm:text-lg ${section.textColor}`}>{section.title}</h3>
                      <p className="text-sm text-gray-500 hidden sm:block">{section.description}</p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: openSection === section.id ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  </motion.div>
                </div>
              </motion.button>

              <AnimatePresence initial={false}>
                {openSection === section.id && (
                  <motion.section
                    key="content"
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    variants={{
                      open: { opacity: 1, height: "auto" },
                      collapsed: { opacity: 0, height: 0 }
                    }}
                    transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 border-t border-gray-100">
                      {section.id === "profile" && (
                        <div>
                          {editMode ? (
                            <form onSubmit={handleProfileSubmit} className="space-y-4">
                              <div>
                                <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                                <input
                                  id="profile-name"
                                  type="text"
                                  value={nombre}
                                  onChange={(e) => setNombre(e.target.value)}
                                  className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                  disabled={loading}
                                  required
                                />
                              </div>
                              <div>
                                <label htmlFor="profile-tel" className="block text-sm font-medium text-gray-700 mb-1">Teléfono (Opcional)</label>
                                <input
                                  id="profile-tel"
                                  type="tel"
                                  value={telefono}
                                  onChange={(e) => setTelephone(e.target.value)}
                                  placeholder="Ej: +34 600 123 456"
                                  className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                  disabled={loading}
                                />
                              </div>
                              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <motion.button
                                  whileHover={{ scale: 1.03 }}
                                  whileTap={{ scale: 0.97 }}
                                  type="submit"
                                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors flex-1 order-1 sm:order-2"
                                  disabled={loading}
                                >
                                  {loading ? "Guardando..." : "Guardar Cambios"}
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.03 }}
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() => setEditMode(false)}
                                  className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex-1 order-2 sm:order-1"
                                  type="button"
                                  disabled={loading}
                                >
                                  Cancelar
                                </motion.button>
                              </div>
                            </form>
                          ) : (
                            <div className="space-y-3">
                              <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
                                <span className="text-sm text-gray-500">Nombre:</span>
                                <span className="text-sm font-medium text-gray-800">{userData?.nombre || "No especificado"}</span>
                              </div>
                              <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
                                <span className="text-sm text-gray-500">Email:</span>
                                <span className="text-sm font-medium text-gray-800">{userData?.email || "No especificado"}</span>
                              </div>
                              <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
                                <span className="text-sm text-gray-500">Teléfono:</span>
                                <span className="text-sm font-medium text-gray-800">{userData?.telefono || "No especificado"}</span>
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setEditMode(true)}
                                className="mt-4 w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                              >
                                Editar Información
                              </motion.button>
                            </div>
                          )}
                        </div>
                      )}

                      {section.id === "security" && (
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                          <div>
                            <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1">Nueva Contraseña</label>
                            <input
                              id="new-password"
                              type="password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                              disabled={loading}
                              autoComplete="new-password"
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1">Confirmar Nueva Contraseña</label>
                            <input
                              id="confirm-password"
                              type="password"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className={`w-full p-3 rounded-lg border ${password && confirmPassword && password !== confirmPassword ? 'border-red-400' : 'border-gray-200'} focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all`}
                              disabled={loading}
                              autoComplete="new-password"
                              required
                            />
                            {password && confirmPassword && password !== confirmPassword && (
                              <p className="text-xs text-red-600 mt-1">Las contraseñas no coinciden.</p>
                            )}
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            className="mt-2 w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors text-sm font-medium"
                            disabled={loading || !password || password !== confirmPassword}
                          >
                            {loading ? "Actualizando..." : "Actualizar Contraseña"}
                          </motion.button>
                        </form>
                      )}

                      {section.id === "notifications" && (
                        <div className="space-y-4">
                          <label className="flex items-center justify-between p-4 bg-gray-50/80 rounded-lg border border-gray-100 cursor-pointer hover:bg-gray-100/50 transition-colors">
                            <span className="flex-1 mr-4">
                              <span className="font-medium text-sm text-gray-800 block">Notificaciones por Correo</span>
                              <span className="text-xs text-gray-500">Recibe resúmenes, noticias y ofertas importantes.</span>
                            </span>
                            <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                              <input
                                type="checkbox"
                                name="emailNotifications"
                                id="emailNotifications"
                                checked={notificationPrefs.emailNotifications}
                                onChange={(e) => setNotificationPrefs((prev) => ({ ...prev, emailNotifications: e.target.checked }))}
                                className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer border-gray-300 checked:border-blue-500 checked:right-0 checked:bg-blue-500 focus:outline-none"
                              />
                              <label htmlFor="emailNotifications" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"></label>
                            </div>
                          </label>

                          <label className="flex items-center justify-between p-4 bg-gray-50/80 rounded-lg border border-gray-100 cursor-pointer hover:bg-gray-100/50 transition-colors">
                            <span className="flex-1 mr-4">
                              <span className="font-medium text-sm text-gray-800 block">Notificaciones Push</span>
                              <span className="text-xs text-gray-500">Alertas directas en tu dispositivo (si está soportado).</span>
                            </span>
                            <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                              <input
                                type="checkbox"
                                name="pushNotifications"
                                id="pushNotifications"
                                checked={notificationPrefs.pushNotifications}
                                onChange={(e) => setNotificationPrefs((prev) => ({ ...prev, pushNotifications: e.target.checked }))}
                                className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer border-gray-300 checked:border-blue-500 checked:right-0 checked:bg-blue-500 focus:outline-none"
                              />
                              <label htmlFor="pushNotifications" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"></label>
                            </div>
                          </label>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleNotificationPrefsChange}
                            className="mt-2 w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors text-sm font-medium"
                            disabled={loading}
                          >
                            {loading ? "Guardando..." : "Guardar Preferencias"}
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Historial de Pagos y Facturación */}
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
              <motion.div
                animate={{ rotate: isPaymentSectionOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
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
                  open: { opacity: 1, height: "auto" },
                  collapsed: { opacity: 0, height: 0 }
                }}
                transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                className="overflow-hidden"
              >
                <div className="p-5 sm:p-6 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Tus Pagos</h3>
                    <Link
                      to="/dashboard/refunds"
                      className="text-sm text-blue-600 hover:underline font-medium"
                    >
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
                            <p className="font-semibold text-sm sm:text-base text-gray-800">{payment.description || "Servicio Contratado"}</p>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                              {new Date(payment.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                              {payment.provider && ` via ${payment.provider}`}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600">
                              Método: {payment.method || "No especificado"}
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
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                              payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                              payment.status === 'refunded' ? 'bg-yellow-100 text-yellow-800' :
                              payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {payment.status ? payment.status.charAt(0).toUpperCase() + payment.status.slice(1) : "Desconocido"}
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

        {/* Acciones de Cuenta */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-red-700">Acciones de Cuenta</h3>
            <p className="text-sm text-gray-500">Gestiona el estado y acceso a tu cuenta.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "#f3f4f6" }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="px-4 py-3 bg-gray-50 text-gray-700 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
              disabled={loading}
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión en este Dispositivo
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "#fee2e2" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-3 bg-red-50 text-red-600 rounded-xl border border-red-200 hover:border-red-300 hover:bg-red-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
              disabled={loading}
            >
              <Trash className="w-4 h-4" />
              Eliminar Mi Cuenta Permanentemente
            </motion.button>
          </div>
        </div>

        {/* Modal de Confirmación */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              key="delete-confirm-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full border border-gray-200"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-red-700">Confirmar Eliminación de Cuenta</h3>
                  <button onClick={() => setShowDeleteConfirm(false)} className="p-1 text-gray-400 hover:text-gray-600">
                    <X size={20} />
                  </button>
                </div>

                <p className="text-sm text-gray-600 mb-6">
                  Estás a punto de eliminar tu cuenta de forma <strong className="font-medium text-red-600">permanente</strong>.
                  Toda tu información, progresos, historial y datos asociados serán borrados y <strong className="font-medium">no podrán recuperarse</strong>.
                  ¿Estás completamente seguro de que deseas continuar?
                </p>
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                    disabled={loading}
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDeleteAccount}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-60"
                    disabled={loading}
                  >
                    {loading ? "Eliminando..." : "Sí, Eliminar mi Cuenta"}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Settings;