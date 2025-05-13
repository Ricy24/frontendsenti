// src/components/ChallengeCard.tsx
import { Link } from 'react-router-dom';
import { ChallengeInstance } from '../types';

interface Props {
  challenge: ChallengeInstance;
}

const ChallengeCard: React.FC<Props> = ({ challenge }) => {
  return (
    <div className="challenge-card border p-4 rounded shadow">
      <h3 className="text-xl font-bold">{challenge.challenge.title}</h3>
      <p className="text-gray-600">{challenge.challenge.description}</p>
      <p className="text-sm text-gray-500">Categoría: {challenge.challenge.category.name}</p>
      <Link
        to={`/challenge/${challenge.id}`}
        className="mt-2 inline-block bg-blue-500 text-white p-2 rounded"
      >
        Comenzar Reto
      </Link>
    </div>
  );
};

export default ChallengeCard;