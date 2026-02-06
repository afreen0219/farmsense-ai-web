import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../../services/AuthService";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    const result = await AuthService.login(username, password);
    if (result.success) {
      navigate(result.redirect || "/dashboard");
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col lg:flex-row">
      {/* ===== MOBILE HEADER ===== */}
      <div className="lg:hidden flex items-center justify-center gap-2 py-6">
        <span className="text-2xl">🌱</span>
        <span className="text-2xl font-bold text-green-800">
          FarmSense AI
        </span>
      </div>

      {/* LEFT: Login Form */}
      <div className="w-full lg:w-1/2 flex justify-center px-4 pb-10 lg:pb-0">
        <div className="bg-white shadow-xl rounded-2xl w-full max-w-md p-8 mt-4 lg:mt-0">
          {/* App Stores */}
          <div className="flex gap-2 mb-6 justify-center lg:justify-start">
            <img src="/google-play.png" alt="Google Play" className="h-8" />
            <img src="/app-store.png" alt="App Store" className="h-8" />
          </div>

          <h2 className="text-gray-600 text-center lg:text-left">
            Welcome
          </h2>
          <h1 className="text-3xl font-bold mb-6 text-center lg:text-left">
            Log In
          </h1>

          {error && (
            <p className="text-red-500 text-sm mb-4 text-center font-medium">
              {error}
            </p>
          )}

          <div className="space-y-4">
            <InputField
              label="Your Email"
              type="email"
              placeholder="Your email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <InputField
              label="Password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="text-right text-sm text-green-600 cursor-pointer">
              Login help needed?
            </div>

            <button
              onClick={handleLogin}
              className="w-full bg-green-700 hover:bg-green-800 text-white py-3 rounded-lg font-semibold transition"
            >
              Log In
            </button>

            <p className="text-center text-sm mt-6">
              Don&apos;t have an account?{" "}
              <span
                onClick={() => navigate("/signup")}
                className="text-green-700 font-semibold cursor-pointer"
              >
                Sign up
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT: PC Illustration */}
      <div className="hidden lg:flex w-1/2 relative items-center justify-center bg-gradient-to-br from-green-100 to-green-200">
        <div className="absolute top-10 right-10 flex items-center gap-2">
          <span className="text-2xl">🌱</span>
          <span className="text-2xl font-bold text-green-800">
            FarmSense AI
          </span>
        </div>

        <img
          src="/farm-illustration.png"
          alt="Farm Illustration"
          className="w-3/4"
        />
      </div>
    </div>
  );
};

/* ---------- INPUT COMPONENT ---------- */
const InputField = ({ label, type, placeholder, value, onChange }) => (
  <div>
    <label className="text-sm text-gray-600">{label}</label>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full mt-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
    />
  </div>
);

export default Login;
