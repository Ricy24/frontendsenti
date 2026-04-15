import React, { useState, useEffect } from "react"; // React import necesario para JSX
import {
  createBrowserRouter,
  RouterProvider,
  createRoutesFromElements,
  Route,
  Navigate,
  Link,
  useLocation,
  useSearchParams,
  useParams,     // <--- Agregando useParams
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

// --- LAYOUTS ---
import DashboardLayout from "./layouts/DashboardLayout";
import PsychologistLayout from "./layouts/PsychologistLayout";

// --- PSICOLOGIA ---
import PsychologistAuth from "./psicologia/PsychologistAuth";
import PsychologistDashboard from "./psicologia/PsychologistDashboard";
import PsychologistCalendar from "./psicologia/PsychologistCalendar";
import SessionCompletedChallenges from "./psicologia/SessionCompleted";
import PatientDetails from "./pages/PatientDetails";
import PsychologistRegister from "./psicologia/PsychologistRegister";
import AcceptInvitationPage from './pages/therapy/AcceptInvitationPage';

// Import para el wrapper de invitaciÃ³n


// Wrapper para extraer el token de la URL y redirigir con query param
function AcceptInvitationPageWrapper() {
  const { token } = useParams();
  if (token) {
    return <Navigate to={`/accept-invitation?token=${encodeURIComponent(token)}`} replace />;
  }
  return <AcceptInvitationPage />;
}

// --- PAGINA DE EXTRAER PSICOLOGAS ---
import PsychologistsListPage from './pages/PsychologistsListPage';

// --- AUTH ---
import Auth from "./components/Auth";
import ResetPassword from './components/ResetPassword';

// --- SETUP ---
import SetupPage from "./pages/Setup";

// --- NUEVAS IMPORTACIONES PARA EL MARKETPLACE ---
import MarketplacePage from './pages/Marketplace/MarketplacePage';
// --- FIN DE NUEVAS IMPORTACIONES ---

// --- DASHBOARD ---
import Dashboard from "./pages/dashboard/Dashboard";
import Resources from "./pages/Resources";
import AyudaPage from './pages/AyudaPage';
import DiaryEntryForm from './pages/diary/DiaryEntryForm';
import EmotionSelect from './pages/diary/EmotionSelect';
import DiaryPage from "./pages/diary";
import Spotify from "./pages/spotify";
import SpotifyWrappedLoadingPage from './pages/spotify/SpotifyWrappedLoadingPage'; // <--- NUEVO COMPONENTE
import SpotifyWrappedStoriesPage from './pages/spotify/SpotifyWrappedStoriesPage'; // <--- NUEVO COMPONENTE (para despuÃ©s)
// ... tus otras importaciones de pÃ¡gina y layouts ...
// import ProtectedRoute from './components/ProtectedRoute'; // O como se llame tu componente de ruta protegida
// import DashboardLayout from './layouts/DashboardLayout'; // Si esta ruta va dentro de un layout


// --- TERAPIA ---
import TherapyPage from "./pages/therapy/TherapyPage";
import InitialAssessmentPage from './pages/therapy/InitialAssessmentPage';
import ChallengeDetail from './pages/therapy/complements/ChallengeDetail';
import CollaborativeChallengeForm from './pages/therapy/complements/CollaborativeChallengeForm';
import CompletedChallengesPage from './pages/therapy/complements/CompletedChallengesPage';
import ProgressAndCheck from "./pages/ProgressAndCheck";
import GeneratedChallengesPage from "./pages/GeneratedChallengesPage";

// --- CALENDARIO ---
import { CalendarPage } from './pages/calendar/index';
import ScheduleSessionPage from './pages/calendar/ScheduleSessionPage';
import ChatPage from './pages/ChatPage';
import ScheduleSession from './components/ScheduleSession';

// --- PAGOS ---
import TherapyShop from './components/TherapyShop';
import PaymentResponsePage from './pages/PaymentResponsePage';

// --- COMUNIDAD ---
import Community from "./pages/community/Community";
import PostDetail from "./pages/PostDetail";

// --- CONFIGURACION ---
import Settings from "./pages/settings/Settings";
import PublicProfile from "./pages/PublicProfile";

// --- REMBOLSO ---
import Refunds from "./pages/Refunds";

// --- ASISTENTE ---
import Assistant from "./pages/Assistant";

// --- CONTEXTOS ---
import { UserProvider } from "./context/UserContext";
import { AuthenticationProvider } from "./context/AuthenticationContext";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";

// --- API ---
import { getUserInfo } from "./services/api"; // AsegÃºrate que la ruta sea correcta

// --- COMPONENTES REUTILIZABLES ---
// Considera mover LoadingSpinner a un directorio de componentes si lo usas en varios sitios
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
  </div>
);


// --- Componente ErrorPage (Sin cambios respecto a tu Ãºltima versiÃ³n) ---
const ErrorPage = () => {
  const [showContactOptions, setShowContactOptions] = useState(false);
  const toggleContactOptions = () => setShowContactOptions(!showContactOptions);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-md w-full px-8 py-12 bg-white rounded-xl shadow-xl text-center relative overflow-hidden">
        {/* Decoraciones */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-100 rounded-full -mr-12 -mt-12"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-blue-100 rounded-full -ml-8 -mb-8"></div>
        <div className="relative">
          {/* Icono y TÃ­tulo */}
          <div className="mb-8 relative inline-block">
             <div className="absolute inset-0 bg-purple-200 rounded-full transform scale-150 opacity-30 animate-pulse"></div>
             <svg className="relative w-16 h-16 text-purple-500 mx-auto" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
           <h1 className="text-4xl font-bold text-gray-900 mb-2">PÃ¡gina no encontrada</h1>
          <div className="w-16 h-1 bg-purple-500 mx-auto mb-4"></div>
           <p className="text-gray-600 mb-8">La pÃ¡gina que buscas no existe o ha sido movida.</p>
           {/* Botones */}
           <div className="flex flex-col md:flex-row justify-center gap-4 mb-8">
             <Link
                to="/" // Apunta a la raÃ­z para que ProtectedRoute decida
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-md transform hover:-translate-y-1"
             >
               Volver a Inicio
             </Link>
             <button
               onClick={toggleContactOptions}
               className={`px-6 py-3 bg-white border border-purple-600 text-purple-600 font-medium rounded-lg transition-all duration-300 shadow-md hover:bg-purple-50 flex items-center justify-center gap-2 ${showContactOptions ? "bg-purple-50" : ""}`}
             >
               Contactar a Soporte
                <svg className={`w-4 h-4 transform transition-transform duration-300 ${showContactOptions ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
             </button>
           </div>
           {/* Opciones de contacto */}
           <div className={`transition-all duration-500 ease-in-out overflow-hidden ${showContactOptions ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
             <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">ContÃ¡ctanos por:</h3>
                {/* AÃ±ade aquÃ­ tus links de contacto reales */}
                <a href="https://wa.me/TUNUMERO" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-green-600 hover:text-green-700 mb-2">
                   {/* Icono WhatsApp */}
                   WhatsApp
               </a>
             </div>
           </div>
         </div>
       </div>
     </div>
   );
};


// --- Componente ProtectedRoute (VERSIÃ“N CON REFRESH EN NAVEGACIÃ“N) ---
const ProtectedRoute = ({ children, allowedPsychologist = false }) => {
  // Estados
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("authToken"));
  const [isPsychologist, setIsPsychologist] = useState(false);
  const [isSetupPending, setIsSetupPending] = useState(true); // Inicia como true o indeterminado hasta que la API responda
  const [loading, setLoading] = useState(true); // Inicia cargando
  const [searchParams] = useSearchParams();
  const location = useLocation(); // Hook para obtener la ruta actual y el state
  const invitationToken = searchParams.get("token");

  // Lee si venimos directamente desde SetupPage
  const setupJustCompleted = location.state?.setupJustCompleted || localStorage.getItem('setupJustCompleted') === 'true';

  useEffect(() => {
    // Flag para evitar actualizaciones de estado si el componente se desmonta rÃ¡pido
    let isMounted = true;

    const checkUserStatus = async () => {
       // No iniciar carga si solo es un cambio de ruta y ya estÃ¡bamos autenticados (mÃ¡s fluido)
       // Solo mostrar carga la primera vez o si no estamos autenticados.
       // Si ya estÃ¡bamos autenticados y solo cambia la ruta, la carga serÃ¡ implÃ­cita
       // mientras esperamos la API, pero no bloquearemos la UI con el spinner necesariamente.
      // setLoading(true); // <-- Quitar esto para evitar spinner en cada navegaciÃ³n interna

      const token = localStorage.getItem("authToken");
      console.log(`ProtectedRoute useEffect [path: ${location.pathname}]: Verificando estado... Token: ${!!token}`);

      if (!token) {
        if (isMounted) {
          setIsAuthenticated(false);
          setIsPsychologist(false);
          setIsSetupPending(false); // Si no hay token, no hay setup pendiente
          setLoading(false); // Termina la carga inicial si no hay token
        }
        return;
      }

      // Si venimos del setup completado, establecer isSetupPending a false inmediatamente
      if (setupJustCompleted) {
        console.log(`ProtectedRoute: setupJustCompleted detectado, estableciendo isSetupPending=false de forma inmediata`);
        if (isMounted) {
          setIsSetupPending(false);
        }
      }

      // Si ya estamos autenticados pero cambia la ruta,
      // podemos mantener el estado anterior mientras verificamos
      // para evitar "flickering" o bloqueos innecesarios.
      // Pero SÃ necesitamos llamar a la API para refrescar isSetupPending.

      try {
        console.log(`ProtectedRoute useEffect [path: ${location.pathname}]: Llamando a getUserInfo...`);
        const response = await getUserInfo();
        console.log(`ProtectedRoute useEffect [path: ${location.pathname}]: Respuesta getUserInfo:`, response);

        if (isMounted) {
          const needsSetup = response.is_new_user || false;
          const psychologistStatus = response.is_psychologist || false;

          console.log(`CheckUserStatus [path: ${location.pathname}]: Auth=true, NeedsSetup(API)=${needsSetup}, IsPsychologist=${psychologistStatus}`);

          setIsPsychologist(psychologistStatus);
          
          // Si setupJustCompleted es true, no volver atrás a isSetupPending=true  
          if (setupJustCompleted && needsSetup) {
            console.log(`CheckUserStatus: Setup completado pero API aún dice is_new_user=true. Usando estado local setupJustCompleted=true`);
            setIsSetupPending(false); // Mantener false aunque la API diga true
          } else {
            setIsSetupPending(needsSetup); // <--- Actualiza el estado PENDIENTE con la respuesta FRESCA
          }
          
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error(`Error verificando usuario en ProtectedRoute [path: ${location.pathname}]:`, error);
        if (isMounted) {
          setIsAuthenticated(false);
          setIsPsychologist(false);
          setIsSetupPending(false); // Asumir no pendiente si hay error
          localStorage.removeItem("authToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem('terapiaId');
        }
      } finally {
        if (isMounted) {
          // Solo desactivar el loading inicial la primera vez
          if (loading) setLoading(false);
        }
      }
    };

    checkUserStatus();

    // FunciÃ³n de limpieza para evitar actualizaciones en componente desmontado
    return () => {
      isMounted = false;
      console.log(`ProtectedRoute useEffect cleanup [path: ${location.pathname}]`);
    };
    // ---- DEPENDENCIA CLAVE ----
    // Ejecutar cada vez que el pathname (la ruta) cambie
  }, []); // <-- Â¡AÃ‘ADIR DEPENDENCIA!

  // --- LÃ³gica de Renderizado/RedirecciÃ³n ---

  // 1. Mostrar Carga INICIAL mientras se verifica por primera vez
  if (loading) {
    console.log(`ProtectedRoute Render [path: ${location.pathname}]: Mostrando LoadingSpinner INICIAL...`);
    return <LoadingSpinner />;
  }

  // 2. Si NO estÃ¡ autenticado -> Redirigir a /auth (despuÃ©s de la carga inicial)
  if (!isAuthenticated) {
    console.log(`ProtectedRoute Render [path: ${location.pathname}]: No autenticado. Redirigiendo a /auth.`);
    const authPath = `/auth${invitationToken ? `?token=${invitationToken}` : ""}`;
    return <Navigate to={authPath} state={{ from: location }} replace />;
  }

  // --- Decisiones para usuarios AUTENTICADOS ---
   console.log(`ProtectedRoute Render [path: ${location.pathname}]: Verificando redirecciones. IsAuth=${isAuthenticated}, IsSetupPending(API STATE)=${isSetupPending}, IsPsychologist=${isPsychologist}, SetupJustCompleted=${setupJustCompleted}`);

  // 3. Setup COMPLETO (segÃºn API) pero intenta acceder a /setup
  if (!isSetupPending && location.pathname === '/setup') {
     console.log(`ProtectedRoute Render [path: ${location.pathname}]: Setup COMPLETO (API), intento de acceso a /setup. Redirigiendo.`);
     const dashboardPath = isPsychologist ? "/psychologist" : "/dashboard";
     return <Navigate to={dashboardPath} replace />;
  }

  // 4. Setup PENDIENTE (segÃºn API STATE) y NO estÃ¡ en /setup -> Â¿Redirigir a /setup?
  if (isSetupPending && location.pathname !== '/setup' && !isPsychologist) {
    // EXCEPCIÃ“N: Si venimos JUSTO AHORA del setup, permitir acceso al dashboard aunque la API AÃšN diga pendiente.
    if (location.pathname === '/dashboard' && setupJustCompleted) {
       console.warn(`ProtectedRoute Render [path: ${location.pathname}]: Setup PENDIENTE (API STATE), pero setupJustCompleted=true. PERMITIENDO acceso TEMPORAL a ${location.pathname}.`);       
       // Limpiar el flag de localStorage después de usarlo
       if (localStorage.getItem('setupJustCompleted') === 'true') {
         localStorage.removeItem('setupJustCompleted');
         console.log(`ProtectedRoute: Limpiado setupJustCompleted de localStorage`);
       }
              // Permitir continuar...
    } else {
       // CASO NORMAL: La API (en su Ãºltima comprobaciÃ³n) dice pendiente Y no aplica la excepciÃ³n -> Redirigir a /setup.
       console.log(`ProtectedRoute Render [path: ${location.pathname}]: Setup PENDIENTE (API STATE) y sin excepciÃ³n 'setupJustCompleted'. Redirigiendo a /setup.`);
       return <Navigate to="/setup" replace />;
    }
  }

  // 5. VerificaciÃ³n de Roles (PsicÃ³logo vs Usuario Normal)
  if (allowedPsychologist && !isPsychologist) {
    if(location.pathname.startsWith('/psychologist')) {
      console.log(`ProtectedRoute Render [path: ${location.pathname}]: Ruta psicÃ³logo, usuario no lo es. Redirigiendo a /dashboard.`);
      return <Navigate to="/dashboard" replace />;
    }
  }
  if (!allowedPsychologist && isPsychologist) {
     if(!location.pathname.startsWith('/psychologist')) {
        console.log(`ProtectedRoute Render [path: ${location.pathname}]: Ruta NO psicÃ³logo, usuario SÃ lo es. Redirigiendo a /psychologist.`);
       return <Navigate to="/psychologist" replace />;
     }
  }

  // 6. Si pasÃ³ TODAS las verificaciones -> Permitir acceso
  console.log(`ProtectedRoute Render [path: ${location.pathname}]: Acceso PERMITIDO. IsSetupPending(API STATE)=${isSetupPending}, IsPsychologist=${isPsychologist}, SetupJustCompleted=${setupJustCompleted}`);
  return children;
};


// --- Componente Principal App ---
const App = () => {
  // --- DefiniciÃ³n del Router ---
  const router = createBrowserRouter(
    createRoutesFromElements(
      <>
        {/* --- RUTA RAÃZ --- */}
        {/* Protegida: Decide si ir a /dashboard, /setup o /auth */}
        <Route
          errorElement={<ErrorPage />}
        />

        {/* --- RUTAS PÃšBLICAS o con LÃ³gica Propia de Auth --- */}
        <Route path="/auth" element={<Auth />} errorElement={<ErrorPage />} />
        <Route path="/psychologist/auth" element={<PsychologistAuth />} errorElement={<ErrorPage />} />
        <Route path="/psychologist/register" element={<PsychologistRegister />} errorElement={<ErrorPage />} />
        <Route path="/reset-password" element={<ResetPassword />} errorElement={<ErrorPage />} />
        <Route path="/psychologists" element={<PsychologistsListPage />} errorElement={<ErrorPage />} />
        <Route path="/accept-invitation" element={<AcceptInvitationPage />} errorElement={<ErrorPage />} />
        {/* Ruta adicional para aceptar el token como parte de la URL */}
        <Route path="/accept-invitation/:token" element={<AcceptInvitationPageWrapper />} errorElement={<ErrorPage />} />
        
        {/* Ruta para la configuraciÃ³n inicial del usuario */}
        <Route 
          path="/setup" 
          element={
            <ProtectedRoute>
              <SetupPage />
            </ProtectedRoute>
          } 
          errorElement={<ErrorPage />} 
        />

        {/* --- RUTAS DEL DASHBOARD DE USUARIO --- */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>} // Protege el layout
          errorElement={<ErrorPage />}
        >
          {/* Ãndice del Dashboard */}
          <Route index element={<Dashboard />} /> {/* Renderizado dentro del Layout */}

          {/* Sub-rutas (ya estÃ¡n implÃ­citamente protegidas por el layout padre) */}
          <Route path="ayuda" element={<AyudaPage />} />
          <Route path="spotify-connect" element={<Spotify />} />
          <Route path="spotify-wrapped/loading" element={<SpotifyWrappedLoadingPage />} />
          <Route path="spotify-wrapped/stories" element={<SpotifyWrappedStoriesPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="calendar/schedule" element={<ScheduleSessionPage />} />
          <Route path="schedule" element={<ScheduleSession />} />
          <Route path="chat/:therapyId" element={<ChatPage />} />
          <Route path="shop" element={<TherapyShop />} />
          <Route path="payment-response" element={<PaymentResponsePage />} />
          {/* Grupo Terapia */}
          <Route path="therapy">
            <Route index element={<TherapyPage />} />
            <Route path="assessment" element={<InitialAssessmentPage />} />
            <Route path=":therapyId">
                <Route path="challenge/:challengeId" element={<ChallengeDetail />} />
                <Route path="completed" element={<CompletedChallengesPage />} />
                <Route path="collaborative-challenge" element={<CollaborativeChallengeForm />} />
            </Route>
          </Route>
          {/* Asistente (Doble protecciÃ³n si es necesario, o quitarla si el layout basta) */}
          {/* <Route path="assistant" element={<ProtectedRoute><Assistant /></ProtectedRoute>} errorElement={<ErrorPage />}/> */}
          <Route path="assistant" element={<Assistant />} errorElement={<ErrorPage />}/>
          <Route path="community" element={<Community />} />
          <Route path="community/post/:postId" element={<PostDetail />}/>
          <Route path="settings" element={<Settings />} />
          <Route path="refunds" element={<Refunds />} />
          <Route path="resources" element={<Resources />} />
          <Route path="marketplace" element={<MarketplacePage />} errorElement={<ErrorPage />} />
          <Route path="progress-and-check" element={<ProgressAndCheck />} />
          <Route path="generated-challenges" element={<GeneratedChallengesPage />} />
          <Route path="diary" element={<DiaryPage />} />
          <Route path="diary/emotions" element={<EmotionSelect isPage />} />
          <Route path="diary/new" element={<DiaryEntryForm />} />
          <Route path="public-profile/:userId" element={<PublicProfile />} />
        </Route>

        {/* --- RUTAS DEL DASHBOARD DE PSICÃ“LOGO --- */}
        <Route
          path="/psychologist"
          element={<ProtectedRoute allowedPsychologist={true}><PsychologistLayout /></ProtectedRoute>} // Protege y exige rol
          errorElement={<ErrorPage />}
        >
          <Route index element={<PsychologistDashboard />} />
          <Route path="patient/:patientId" element={<PatientDetails />} />
          <Route path="calendar" element={<PsychologistCalendar />} />
          <Route path="Recursos" element={<SessionCompletedChallenges />} />
        </Route>

        {/* --- RUTA CATCH-ALL --- */}
        {/* Se activa si ninguna de las rutas anteriores coincide */}
        <Route path="*" element={<ErrorPage />} />
      </>
    ),
    // Opciones del Router (como las tenÃ­as)
    {
      future: {
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      },
    }
  );

  // --- Renderizado Principal con Proveedores ---
  return (
    <GoogleReCaptchaProvider reCaptchaKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}>
      <AuthenticationProvider>
        <UserProvider>
          {/* <TherapyProvider> */} {/* Si necesitas un contexto global de terapia */}
            <RouterProvider router={router} />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: { background: "#333", color: "#fff" },
              }}
            />
          {/* </TherapyProvider> */}
        </UserProvider>
      </AuthenticationProvider>
    </GoogleReCaptchaProvider>
  );
};

export default App; 
