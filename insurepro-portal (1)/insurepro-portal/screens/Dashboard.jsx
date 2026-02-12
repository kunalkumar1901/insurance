import React from 'react';

const Dashboard = ({ user, onLogout, onOpenAI }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
              <img alt="User" src={`https://picsum.photos/seed/${user.email}/100`} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Welcome, {user.role}</p>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user.fullName}</h1>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            <span className="material-icons text-sm">logout</span>
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
          {/* AI Call to Action */}
          <div className="relative overflow-hidden bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-8 shadow-xl shadow-primary/20 group cursor-pointer hover:shadow-2xl transition-all" onClick={onOpenAI}>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Need Help?</h2>
                <p className="text-white/90 text-lg mb-4">Chat with ProAI - your advanced insurance assistant</p>
                <button className="px-6 py-3 bg-white text-primary rounded-lg text-sm font-bold flex items-center gap-2 group-hover:gap-3 transition-all hover:bg-slate-50">
                  Launch AI Assistant
                  <span className="material-icons">auto_awesome</span>
                </button>
              </div>
              <span className="material-icons text-white/10 text-8xl hidden lg:block">auto_awesome</span>
            </div>
          </div>

          {/* Quick Stats/Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-4">
                <span className="material-icons text-2xl">history</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Active Claims</p>
              <h4 className="text-3xl font-bold dark:text-white">03</h4>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                <span className="material-icons text-2xl">policy</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Active Policies</p>
              <h4 className="text-3xl font-bold dark:text-white">05</h4>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <span className="material-icons text-2xl">account_balance_wallet</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Coverage Amount</p>
              <h4 className="text-3xl font-bold dark:text-white">$150K</h4>
            </div>
          </div>

          {/* List Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white">Recent Activity</h3>
              <button className="text-xs font-bold text-primary">View All</button>
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm active:scale-95 transition-all cursor-pointer">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${i === 1 ? 'bg-blue-100 text-blue-600' : i === 2 ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'}`}>
                    <span className="material-icons">{i === 1 ? 'directions_car' : i === 2 ? 'home' : 'medical_services'}</span>
                  </div>
                  <div className="flex-1">
                    <h5 className="text-sm font-bold dark:text-white">{i === 1 ? 'Auto Insurance' : i === 2 ? 'Home Shield' : 'Health Basic'}</h5>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">Renewal in {i * 12} days</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">${i * 145}.00</p>
                    <p className="text-[10px] text-green-500 font-bold uppercase">Paid</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>&copy; 2026 InsurePro Portal. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
