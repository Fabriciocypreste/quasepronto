import React, { useState } from 'react';

interface AdminPageProps {
  onImportChannels: (channelListText: string) => boolean;
}

const AdminPage: React.FC<AdminPageProps> = ({ onImportChannels }) => {
  const [channelListText, setChannelListText] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleImportClick = () => {
    setFeedback(null);
    const success = onImportChannels(channelListText);
    if (success) {
      setFeedback({ message: 'Canais importados com sucesso! Navegue para a seção "Canais" para vê-los.', type: 'success' });
    } else {
      setFeedback({ message: 'Falha ao importar. Verifique o formato da lista (separado por vírgula ou pipe) e se a lista não está vazia.', type: 'error' });
    }
    setTimeout(() => setFeedback(null), 7000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 text-black dark:text-white">
      <div className="flex items-center space-x-3 mb-8">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-teal-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-1.57 1.996A1.532 1.532 0 013.17 8.51c-1.56.38-1.56 2.6 0 2.98a1.532 1.532 0 01.948 2.286c-.836 1.372.734 2.942 1.996 1.57a1.532 1.532 0 012.286.948c.38 1.56 2.6 1.56 2.98 0a1.532 1.532 0 012.286-.948c1.372.836 2.942-.734-1.57-1.996A1.532 1.532 0 0116.83 11.49c1.56-.38 1.56-2.6 0-2.98a1.532 1.532 0 01-.948-2.286c.836-1.372-.734-2.942-1.996-1.57A1.532 1.532 0 0111.49 3.17zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
        </svg>
        <h1 className="text-4xl font-black">Painel de Administração</h1>
      </div>
      
      <div className="space-y-12">
          <div className="bg-gray-100 dark:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Configuração</h2>
            <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    URL da Lista de Filmes Atual
                </label>
                <input 
                    type="text"
                    readOnly
                    value="https://chemorena.com/filmes/filmes.txt"
                    className="mt-1 block w-full bg-gray-200 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                    Este valor está atualmente fixo no código. Atualizações futuras permitirão editá-lo neste painel.
                </p>
            </div>
          </div>
          
          <div className="bg-gray-100 dark:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Importar Lista de Canais Customizada</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Cole sua lista de canais aqui. O formato esperado é <strong>nome,url_stream,url_logo</strong> ou <strong>nome | url_stream | url_logo</strong> por linha. Isso <strong>substituirá</strong> a lista de canais existente.
            </p>
            <textarea
              value={channelListText}
              onChange={(e) => setChannelListText(e.target.value)}
              placeholder="Exemplo:&#10;Canal A,http://stream.com/a.ts,http://logo.com/a.png&#10;ou&#10;Canal B | http://stream.com/b.ts | http://logo.com/b.png"
              className="w-full h-64 p-3 bg-gray-200 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md text-black dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
            <div className="mt-4 flex items-center">
                <button
                    onClick={handleImportClick}
                    className="px-6 py-2 bg-teal-600 text-white font-semibold rounded-md hover:bg-teal-700 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                    disabled={!channelListText.trim()}
                >
                    Importar Canais
                </button>
                {feedback && (
                    <p className={`ml-4 text-sm ${feedback.type === 'success' ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                        {feedback.message}
                    </p>
                )}
            </div>
          </div>
      </div>
    </div>
  );
};

export default AdminPage;