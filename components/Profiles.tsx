import React from 'react';
import { Profile } from '../types';

interface ProfilesProps {
  onProfileSelect: (profile: Profile) => void;
}

const PROFILES: Profile[] = [
  { id: '1', name: 'Usuário', avatarUrl: 'https://occ-0-3413-1490.1.nflxso.net/dnm/api/v6/vN7bi_My87NPKvsBoibU618AKog/AAAABfjwXqIYd3kSIocL-MlLnD-eSA9LCi7SjCo_Qw23VdqeYcI2sp8FLY-DEiUSAlxLV_92BTzaSFmdFlMLiEhlzU2P_m2t-JU.png?r=fdd' },
  { id: '2', name: 'Convidado', avatarUrl: 'https://occ-0-3413-1490.1.nflxso.net/dnm/api/v6/vN7bi_My87NPKvsBoibU618AKog/AAAABb_DHMVDo4Y_qH3pTJsG9hXmB2bbYvVd00s1_l87dyfxeB1G1s1w87o2jpT2s2_EvQ-3E3V2p3uP7E27341GZ5I29y4.png?r=533' },
  { id: '3', name: 'Infantil', avatarUrl: 'https://occ-0-3413-1490.1.nflxso.net/dnm/api/v6/vN7bi_My87NPKvsBoibU618AKog/AAAABffD-plkEbcFmD--9bI1s1W17S2L4eOD3lXEtblQfV1EzaQG-9n9vU-gr1mIqBCs9cT-yrr25I3I-3g-aJ1zTf6w8iY.png?r=913' },
];

const Profiles: React.FC<ProfilesProps> = ({ onProfileSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <h1 className="text-5xl mb-12">Quem está assistindo?</h1>
      <div className="flex flex-wrap justify-center gap-8">
        {PROFILES.map(profile => (
          <div 
            key={profile.id} 
            onClick={() => onProfileSelect(profile)}
            className="flex flex-col items-center cursor-pointer group w-36"
          >
            <div className="w-36 h-36 rounded-md overflow-hidden border-2 border-transparent group-hover:border-black dark:group-hover:border-white transition-all duration-200">
              <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors duration-200">{profile.name}</p>
          </div>
        ))}
        {/* Add Profile Button */}
        <div className="flex flex-col items-center cursor-pointer group w-36" onClick={() => alert('Função não implementada.')}>
             <div className="w-36 h-36 rounded-md border-2 border-transparent group-hover:border-gray-500 dark:group-hover:border-white transition-all duration-200 flex items-center justify-center bg-transparent group-hover:bg-gray-200 dark:group-hover:bg-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
             <p className="mt-4 text-gray-600 dark:text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors duration-200">Adicionar perfil</p>
        </div>
      </div>
      <button className="mt-16 px-8 py-2 border border-gray-400 dark:border-gray-500 text-gray-500 hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white transition-colors duration-200 text-lg tracking-wider">
        Gerenciar perfis
      </button>
    </div>
  );
};

export default Profiles;