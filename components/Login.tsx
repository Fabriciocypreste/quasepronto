
import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email) {
        setError('É necessário inserir um e-mail.');
        setLoading(false);
        return;
    }

    // If password field is empty, use a temporary default password
    const authPassword = password || '123456';

    try {
      // The logic attempts to sign in. If it fails because the user doesn't exist,
      // it then tries to sign them up with the same credentials.
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: authPassword });
      
      if (signInError) {
          if(signInError.message.includes("Invalid login credentials")) {
             const { error: signUpError } = await supabase.auth.signUp({
                email,
                password: authPassword,
            });
            // If sign up also fails (e.g., password too short, user already exists but confirmation needed), show that error.
            if (signUpError) throw signUpError;
            // For this demo, successful sign-up automatically logs the user in.
          } else {
            // Throw other sign-in errors (e.g., network issues)
            throw signInError;
          }
      }
      
    } catch (err: any) {
      setError(err.error_description || err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSignUp = (e: React.MouseEvent) => {
    e.preventDefault();
    alert("Para se cadastrar, basta preencher os campos e clicar em 'Entrar'. Uma nova conta será criada se as credenciais não existirem.");
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-black">
        <div className="absolute inset-0 z-0">
             <img src="https://assets.nflxext.com/ffe/siteui/vlv3/51e5354A-026B-432B-A852-322892976592/8342f9fb-c340-410c-911e-ac04018f278d/BR-pt-20240318-popsignuptwoweeks-perspective_alpha_website_large.jpg" alt="Background" className="w-full h-full object-cover opacity-50" />
        </div>
       <div className="absolute top-0 left-0 p-4 sm:p-8">
            <svg viewBox="0 0 111 30" className="w-28 sm:w-44 h-auto text-red-600" fill="currentColor">
                <path d="M105.062 14.281c0 2.219-1.313 4.125-3.5 5.313c2.062 1.25 3.438 3.125 3.438 5.25c0 3.625-2.938 6.125-7.563 6.125h-8.875v-22h9.25c4.688 0 7.25 2.563 7.25 5.813m-8.5 2.375c.938 0 1.563-.563 1.563-1.688c0-1.125-.625-1.688-1.563-1.688h-2.75v3.375h2.75m-0 6.563c1.25 0 2.063-.688 2.063-2c0-1.313-.813-2-2.063-2h-3v4h3m-19.625-8.938v10.5h3.062v-4.688c1.438-.313 2.5-1.25 2.5-2.813c0-1.688-1.125-2.688-2.813-2.688h-2.75m-3.5-3.563v17.563h3.5v-17.563h-3.5m-8.125 3.563v10.5h3.062v-4.688c1.438-.313 2.5-1.25 2.5-2.813c0-1.688-1.125-2.688-2.813-2.688h-2.75m-3.5-3.563v17.563h3.5v-17.563h-3.5m-9.062 3.563v10.5h3.062v-4.688c1.438-.313 2.5-1.25 2.5-2.813c0-1.688-1.125-2.688-2.813-2.688h-2.75m-3.5-3.563v17.563h3.5v-17.563h-3.5m-8.625 0v3.313h5.188v3.125h-5.188v4.688h5.25v3.125h-8.75v-17.563h8.75v3.313h-5.25m-12.062 0v17.563h3.438l9.313-11.813v11.813h3.438v-17.563h-3.438l-9.313 11.813v-11.813h-3.438"/>
            </svg>
        </div>

       <div className="relative z-10 bg-black/75 p-8 sm:p-16 rounded-md w-full max-w-md">
            <h1 className="text-3xl text-white font-bold mb-6">Entrar</h1>
             {error && <div className="bg-red-700 border border-red-900 text-white p-3 rounded-md mb-4 text-sm">{error}</div>}
            <form onSubmit={handleLogin}>
                <input 
                    type="email" 
                    placeholder="Email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 mb-4 bg-gray-800/80 text-white rounded-md border-b-2 border-transparent focus:outline-none focus:bg-gray-700/90 focus:border-red-600"
                />
                <input 
                    type="password" 
                    placeholder="Senha" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 mb-4 bg-gray-800/80 text-white rounded-md border-b-2 border-transparent focus:outline-none focus:bg-gray-700/90 focus:border-red-600"
                />
                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-3 mt-6 bg-red-600 text-white font-bold rounded-md hover:bg-red-700 transition-colors disabled:bg-red-800"
                >
                    {loading ? 'Aguarde...' : 'Entrar'}
                </button>
                <div className="flex justify-between items-center mt-4 text-sm text-gray-400">
                    <label className="flex items-center select-none">
                        <input type="checkbox" className="form-checkbox bg-gray-700 border-gray-600 text-gray-500 h-4 w-4 rounded-sm focus:ring-0"/>
                        <span className="ml-2">Lembre-se de mim</span>
                    </label>
                    <a href="#" className="hover:underline">Precisa de ajuda?</a>
                </div>
            </form>

            <div className="mt-16 text-gray-400">
                <p>Novo por aqui? <a href="#" onClick={handleSignUp} className="text-white font-semibold hover:underline">Assine agora</a>.</p>
                <p className="text-xs mt-4">Esta página é protegida pelo Google reCAPTCHA para garantir que você não é um robô. <a href="#" className="text-blue-500 hover:underline">Saiba mais.</a></p>
            </div>
        </div>
    </div>
  );
};

export default Login;
