import React, { useState } from 'react';

const RegisterScreen = ({ onBack, onComplete }) => {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('customer');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-12">
      {/* Background decorative shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
      </div>
      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/30">
            <span className="material-icons text-white text-6xl">person_add</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-2">Create Account</h1>
          <p className="text-slate-300 text-lg">Join InsurePro today</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1.5 rounded-full transition-all ${
                s <= step ? 'bg-primary' : 'bg-white/20'
              }`}
            ></div>
          ))}
        </div>

        {/* Registration Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/20">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              {step === 1 ? 'Your Details' : step === 2 ? 'Secure Password' : 'Verification'}
            </h2>
            <p className="text-slate-300">
              {step === 1 ? 'Choose your role and enter your information' : step === 2 ? 'Create a strong password' : 'Review your account info'}
            </p>
          </div>

          <form className="space-y-6">
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
                {/* Role Selection */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-3">Select Your Role</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['customer', 'surveyor'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-3 px-4 rounded-lg font-semibold transition-all ${
                          role === r
                            ? 'bg-primary text-white shadow-lg shadow-primary/30'
                            : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                        }`}
                      >
                        {role === r ? '✓ ' : ''}{r.charAt(0).toUpperCase() + r.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-3 px-4 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="John Doe"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-3 px-4 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="john@example.com"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-3 px-4 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="p-4 bg-blue-500/20 rounded-lg border border-blue-400/30">
                  <div className="flex items-start gap-3">
                    <span className="material-icons text-blue-300">security</span>
                    <p className="text-sm text-slate-200">Create a strong password with at least 8 characters, including uppercase, lowercase, and numbers.</p>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-3 px-4 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-3 px-4 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="p-6 bg-green-500/20 rounded-lg border border-green-400/30 text-center">
                  <span className="inline-flex items-center justify-center w-16 h-16 bg-green-500/30 rounded-full mb-4">
                    <span className="material-icons text-green-300 text-4xl">check_circle</span>
                  </span>
                  <h3 className="text-lg font-bold text-white mb-2">Almost Done!</h3>
                  <p className="text-slate-200 text-sm">
                    Review your information and click complete to create your account.
                  </p>
                </div>

                {/* Review Info */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-slate-300">Role:</span>
                    <span className="text-white font-semibold capitalize">{role}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-slate-300">Name:</span>
                    <span className="text-white font-semibold">{formData.fullName || '-'}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-slate-300">Email:</span>
                    <span className="text-white font-semibold">{formData.email || '-'}</span>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-8 pt-6 border-t border-white/10">
          <button
            onClick={onBack}
            className="flex-1 px-6 py-3 border-2 border-white/30 text-white rounded-lg font-semibold hover:bg-white/10 hover:border-white/50 transition-all active:scale-95"
          >
            Back
          </button>
          <button
            onClick={() => {
              if (step < 3) {
                setStep(step + 1);
              } else {
                onComplete();
              }
            }}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-primary to-blue-600 hover:shadow-lg hover:shadow-primary/50 text-white rounded-lg font-semibold transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {step === 3 ? 'Complete' : 'Continue'}
            <span className="material-icons text-lg">arrow_forward</span>
          </button>
        </div>

        {/* Login Link */}
        <div className="text-center mt-6">
          <p className="text-slate-300 text-sm">
            Already have an account?{' '}
            <button
              onClick={onBack}
              className="text-primary hover:text-blue-400 font-semibold transition-colors"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterScreen;
