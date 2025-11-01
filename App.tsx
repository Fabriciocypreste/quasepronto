
import React from 'react';
import { User } from '@supabase/supabase-js';
import MainApp from './components/MainApp';

const App: React.FC = () => {
  // Objeto de usuário simulado para satisfazer os requisitos de props do MainApp,
  // já que o fluxo de login está temporariamente desativado.
  const mockUser: User = {
    id: 'mock-user-01',
    app_metadata: { provider: 'email' },
    user_metadata: { name: 'Guest' },
    aud: 'authenticated',
    created_at: new Date().toISOString(),
  } as User;

  // A função onSignOut é um placeholder e não executa nenhuma ação
  // já que não há sessão para encerrar.
  const handleSignOut = () => {
    alert('A funcionalidade de login e logout está temporariamente desativada.');
  };

  // Renderiza diretamente o MainApp, contornando os componentes de Login e Perfis.
  return <MainApp user={mockUser} onSignOut={handleSignOut} />;
};

export default App;
