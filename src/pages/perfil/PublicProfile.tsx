import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchPrivateProfile, fetchPublicProfile, fetchPlant, fetchPublicPlant } from '../../services/api';
import { useUser } from '../../context/UserContext';
import toast from 'react-hot-toast';
import ProfileContent from './components/ProfileContent';
import ErrorDisplay from './components/ErrorDisplay';
import { ProfileData, Therapy, Plant } from './types/profile';

const PublicProfile: React.FC = () => {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const { userData, loading: userLoading } = useUser();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [therapies, setTherapies] = useState<Therapy[]>([]);
  const [plants, setPlants] = useState<{ [key: number]: Plant }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    const loadProfileAndTherapies = async () => {
      if (userLoading) return;

      setLoading(true);
      setError(null);
      setProfile(null);
      setTherapies([]);
      setPlants({});
      setIsOwnProfile(false);

      try {
        const currentUserIdFromContext = userData?.uid;
        const isAuthenticated = !!localStorage.getItem('authToken');
        let fetchedProfileData: ProfileData | null = null;

        if (userId) {
          if (isAuthenticated && currentUserIdFromContext && userId === String(currentUserIdFromContext)) {
            fetchedProfileData = await fetchPrivateProfile();
            setIsOwnProfile(true);
          } else {
            fetchedProfileData = await fetchPublicProfile(userId);
            setIsOwnProfile(false);
          }
        } else {
          if (isAuthenticated && currentUserIdFromContext) {
            fetchedProfileData = await fetchPrivateProfile();
            setIsOwnProfile(true);
          } else {
            toast.error('Debes iniciar sesión para ver tu perfil.');
            navigate('/login');
            setLoading(false);
            return;
          }
        }

        if (fetchedProfileData) {
          console.log(`Perfil ${isOwnProfile ? 'privado' : 'público'} cargado:`, fetchedProfileData);
          setProfile(fetchedProfileData);
          const currentTherapies = fetchedProfileData.therapies || [];
          setTherapies(currentTherapies);

          // Fetch plant data for each therapy
          const plantPromises = currentTherapies.map(t =>
            isOwnProfile ? fetchPlant(t.id).catch(() => null) : fetchPublicPlant(t.id).catch(() => null)
          );
          const plantsData = await Promise.all(plantPromises);
          const plantsMap = currentTherapies.reduce((acc, t, i) => {
            if (plantsData[i]) acc[t.id] = plantsData[i];
            return acc;
          }, {} as { [key: number]: Plant });
          setPlants(plantsMap);
        } else {
          throw new Error('No se pudieron cargar los datos del perfil.');
        }
      } catch (err: any) {
        const message = err.message || 'Error desconocido al cargar el perfil';
        console.error('Error cargando perfil:', err);
        setError(message);
        if (message !== 'Debes iniciar sesión para ver tu perfil.') {
          toast.error(`Error: ${message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfileAndTherapies();
  }, [userId, userData, userLoading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"
        ></motion.div>
      </div>
    );
  }

  if (error) {
    return <ErrorDisplay error={error} navigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {profile && (
          <ProfileContent
            profile={profile}
            therapies={therapies}
            plants={plants}
            isOwnProfile={isOwnProfile}
            setPlants={setPlants}
            setProfile={setProfile}
          />
        )}
      </div>
    </div>
  );
};

export default PublicProfile;