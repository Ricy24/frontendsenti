import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, CalendarCheck, LineChart, Leaf, Mic, Heart, Users, Zap } from 'lucide-react';

// Variantes de animación
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

// Página de inicio de Senti
const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 overflow-hidden">
      
      {/* Barra de navegación */}
      <nav className="fixed w-full bg-white/95 backdrop-blur-lg z-50 border-b border-gray-100/50">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
          <Link to="/" className="text-2xl font-bold text-blue-900 tracking-tight">Senti</Link>
          <div className="flex items-center gap-8">
            <Link to="/como-funciona" className="text-sm font-medium text-gray-700 hover:text-blue-900 transition-colors">Cómo Funciona</Link>
            <Link to="/terapias" className="text-sm font-medium text-gray-700 hover:text-blue-900 transition-colors">Terapias</Link>
            <Link to="/comunidad" className="text-sm font-medium text-gray-700 hover:text-blue-900 transition-colors">Comunidad</Link>
            <Link to="/start" className="text-sm px-5 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all shadow-md hover:shadow-lg">Comienza Ahora</Link>
          </div>
        </div>
      </nav>

      {/* Sección Hero mejorada */}
      <section className="min-h-screen pt-24 pb-16 bg-gradient-to-br from-blue-50/80 via-purple-50/40 to-teal-50/60 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-3xl rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-gradient-to-tr from-teal-400/20 to-blue-400/20 blur-3xl rounded-full transform -translate-x-1/2 translate-y-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center pt-20"
          >
            <motion.h1 
              className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-900 via-blue-700 to-teal-800 bg-clip-text text-transparent leading-tight mb-8"
            >
              Tu bienestar,<br/>reimaginado
            </motion.h1>
            <motion.p
              className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed"
            >
              Terapias potenciadas por IA para un crecimiento emocional más profundo y significativo
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row justify-center gap-6 items-center"
            >
              <Link 
                to="/terapias" 
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl text-lg font-medium flex items-center gap-2 group"
              >
                Comienza tu viaje 
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="/como-funciona" 
                className="px-8 py-4 text-blue-900 hover:text-blue-700 font-medium transition-colors text-lg flex items-center gap-2 group"
              >
                Descubre más
                <motion.div
                  whileHover={{ x: 5 }}
                  className="w-5 h-5"
                >
                  →
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Métricas destacadas */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-4xl mx-auto"
          >
            {[
              { number: "500+", label: "Usuarios activos" },
              { number: "98%", label: "Satisfacción" },
              { number: "24/7", label: "Soporte IA" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="text-center p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg"
              >
                <p className="text-4xl font-bold text-blue-900 mb-2">{stat.number}</p>
                <p className="text-gray-600">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Nueva Sección de IA Destacada */}
      <section className="py-24 bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('/ai-pattern.svg')] opacity-10 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Inteligencia Artificial <br/>
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                que te entiende
              </span>
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Nuestro sistema de IA analiza patrones emocionales y adapta cada terapia a tu forma única de ser
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <motion.div
              variants={fadeInUp}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
            >
              <div className="flex items-center gap-4 mb-4">
                <BrainCircuit className="w-8 h-8 text-blue-400" />
                <h3 className="text-xl font-semibold text-white">Análisis Emocional</h3>
              </div>
              <p className="text-blue-100">Procesamiento de lenguaje natural para entender tus emociones en tiempo real</p>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
            >
              <div className="flex items-center gap-4 mb-4">
                <LineChart className="w-8 h-8 text-purple-400" />
                <h3 className="text-xl font-semibold text-white">Patrones Predictivos</h3>
              </div>
              <p className="text-blue-100">Anticipamos tus necesidades basándonos en tu historial y progreso</p>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
            >
              <div className="flex items-center gap-4 mb-4">
                <Zap className="w-8 h-8 text-teal-400" />
                <h3 className="text-xl font-semibold text-white">Respuesta Adaptativa</h3>
              </div>
              <p className="text-blue-100">La terapia evoluciona contigo, ajustándose a tu ritmo y necesidades</p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 p-1 rounded-2xl"
          >
            <div className="bg-gradient-to-br from-blue-900 to-purple-900 rounded-xl p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1">
                  <h4 className="text-2xl font-semibold text-white mb-4">Prueba nuestro Asistente Virtual</h4>
                  <p className="text-blue-100">Experimenta una sesión de demostración con nuestra IA</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-white text-blue-900 rounded-xl font-medium hover:bg-blue-50 transition-colors flex items-center gap-2"
                >
                  Iniciar Demo
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Introducción a Senti */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-4xl font-bold text-blue-900 text-center mb-12"
          >
            Bienvenido(a) a Senti
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-600 text-center max-w-3xl mx-auto mb-16"
          >
            Un espacio donde la inteligencia artificial y la calidez humana se unen para guiarte hacia el equilibrio emocional.
          </motion.p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            <motion.div variants={fadeInUp} className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <BrainCircuit className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-semibold text-blue-900 mb-3">IA Intuitiva</h3>
              <p className="text-gray-600">Ejercicios y guías personalizadas adaptadas a tus emociones y progreso.</p>
            </motion.div>
            <motion.div variants={fadeInUp} className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <Leaf className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-semibold text-blue-900 mb-3">Crecimiento Conectado</h3>
              <p className="text-gray-600">Cuida una planta digital con tu familia o pareja como símbolo de unión.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Sesiones y Ejercicios */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-4xl font-bold text-blue-900 text-center mb-12"
          >
            Tu camino, tu ritmo
          </motion.h2>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-12"
          >
            <motion.div variants={fadeInUp} className="p-6">
              <CalendarCheck className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-semibold text-blue-900 mb-3">Sesiones flexibles</h3>
              <p className="text-gray-600 mb-4">Videollamada o chat con psicólogos expertos, cuando quieras.</p>
              <Link to="/agendar" className="text-blue-600 hover:text-blue-800 font-medium transition-colors">Agendar ahora</Link>
            </motion.div>
            <motion.div variants={fadeInUp} className="p-6">
              <Zap className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-semibold text-blue-900 mb-3">Ejercicios diarios</h3>
              <p className="text-gray-600 mb-4">Actividades personalizadas generadas por IA para tu crecimiento.</p>
              <Link to="/ejercicios" className="text-blue-600 hover:text-blue-800 font-medium transition-colors">Explorar</Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Comunidad */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.h2
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-4xl font-bold text-blue-900 mb-12"
          >
            Conecta y comparte
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto mb-10"
          >
            Publica pensamientos y emociones en nuestra comunidad. Inspírate y comparte con tus seres queridos.
          </motion.p>
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="p-6 bg-white rounded-xl shadow-lg max-w-md mx-auto hover:shadow-xl transition-shadow"
          >
            <p className="text-gray-600 italic mb-4">"Hoy me siento más en paz."</p>
            <div className="flex justify-around text-gray-500 text-sm">
              <span className="hover:text-blue-600 cursor-pointer">❤️ 15</span>
              <span className="hover:text-blue-600 cursor-pointer">💬 8</span>
              <span className="hover:text-blue-600 cursor-pointer">📌 Guardar</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Asistente y Progreso */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-4xl font-bold text-blue-900 text-center mb-12"
          >
            Herramientas para tu viaje
          </motion.h2>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-12"
          >
            <motion.div variants={fadeInUp} className="p-6">
              <Mic className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-semibold text-blue-900 mb-3">Asistente de voz</h3>
              <p className="text-gray-600">Tu guía personal para sesiones, preguntas y motivación diaria.</p>
            </motion.div>
            <motion.div variants={fadeInUp} className="p-6">
              <LineChart className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-semibold text-blue-900 mb-3">Mide tu progreso</h3>
              <p className="text-gray-600">Visualiza tu evolución con gráficos claros y dinámicos.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gradient-to-t from-blue-900 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm mb-4">Senti © 2025 - Creciendo contigo</p>
          <div className="flex justify-center gap-8">
            <Link to="/acerca" className="text-sm hover:text-blue-200 transition-colors">Acerca</Link>
            <Link to="/contacto" className="text-sm hover:text-blue-200 transition-colors">Contacto</Link>
            <Link to="/terminos" className="text-sm hover:text-blue-200 transition-colors">Términos</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;