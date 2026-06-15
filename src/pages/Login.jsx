import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = (credentialResponse) => {
    // Decode the JWT token to get user info
    const token = credentialResponse.credential;
    const payload = JSON.parse(atob(token.split('.')[1]));

    const user = {
      name: payload.name,
      email: payload.email,
      phone: payload.email, // Use email as identifier
      picture: payload.picture,
    };

    loginWithGoogle(user);
    navigate('/');
  };

  const handleGoogleError = () => {
    console.log('Google login failed');
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-1 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amazon-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
            <span className="text-2xl font-bold text-gray-900">fresh<span className="text-amazon-orange">cart</span></span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-1">Welcome</h1>
          <p className="text-gray-500 text-sm">Sign in to start shopping</p>
        </div>

        {/* Google Sign In Button */}
        <div className="flex justify-center mb-6">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            size="large"
            width="300"
            text="signin_with"
            shape="rectangular"
          />
        </div>

        <div className="text-center">
          <p className="text-xs text-gray-400">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
    </div>
  );
}

export default Login;
