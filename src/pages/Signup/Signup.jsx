import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../../services/AuthService";

export default function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    userType: "B2C",
    farmName: "",
    location: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = { ...form };
      const res = await AuthService.signup(payload);

      if (res?.success) {
        navigate("/dashboard");
      } else {
        setError(res?.message || "Signup failed");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col lg:flex-row">
      {/* 🔝 MOBILE HEADER */}
      <div className="lg:hidden flex items-center justify-center gap-2 py-4">
        <span className="text-2xl">🌱</span>
        <span className="text-2xl font-bold text-green-800">
          FarmSense AI
        </span>
      </div>

      {/* LEFT: Signup Form */}
      <div className="w-full lg:w-1/2 flex items-start lg:items-center justify-center px-4 pb-8">
        <div className="bg-white shadow-xl rounded-2xl w-full max-w-md p-6 sm:p-8">
          <h2 className="text-gray-600 text-sm">Welcome</h2>
          <h1 className="text-3xl font-bold mb-6">Sign Up</h1>

          {error && (
            <p className="text-red-500 text-sm mb-4 font-medium">
              {error}
            </p>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Full Name */}
            <Input
              label="Full Name"
              name="name"
              placeholder="Your full name"
              value={form.name}
              onChange={handleChange}
            />

            {/* Farm Name */}
            <Input
              label="Farm Name"
              name="farmName"
              placeholder="Green Valley Poultry Farm"
              value={form.farmName}
              onChange={handleChange}
            />

            {/* Location */}
            <Input
              label="Location"
              name="location"
              placeholder="Muzaffarpur, Bihar"
              value={form.location}
              onChange={handleChange}
            />

            {/* Phone */}
            <Input
              label="Phone"
              name="phone"
              placeholder="9876543210"
              value={form.phone}
              onChange={handleChange}
            />

            {/* Email */}
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="wahid@gmail.com"
              value={form.email}
              onChange={handleChange}
            />

            {/* Password */}
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
            />

            {/* User Type */}
            <div>
              <label className="text-sm text-gray-600">User Type</label>
              <select
                name="userType"
                value={form.userType}
                onChange={handleChange}
                className="w-full mt-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="B2C">B2C (Farmer)</option>
                <option value="B2B">B2B (Business)</option>
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                loading
                  ? "bg-green-400 cursor-not-allowed"
                  : "bg-green-700 hover:bg-green-800"
              }`}
            >
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          {/* Login */}
          <p className="text-center text-sm mt-6">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="text-green-700 font-semibold cursor-pointer"
            >
              Login
            </span>
          </p>
        </div>
      </div>

      {/* RIGHT: Desktop Branding */}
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
}

/* -------- Small Reusable Input -------- */
const Input = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  minLength,
}) => (
  <div>
    <label className="text-sm text-gray-600">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minLength={minLength}
      required
      className="w-full mt-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
    />
  </div>
);
