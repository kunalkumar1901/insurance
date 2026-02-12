import React, { useState } from 'react';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import Dashboard from './screens/Dashboard';
import AIAssistant from './screens/AIAssistant';

const App = () => {
  const [screen, setScreen] = useState('LOGIN');
  const [user, setUser] = useState(null);

  const handleLogin = (role, email) => {
    setUser({
      email,
      fullName: 'Valued User',
      role
    });
    setScreen('DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    setScreen('LOGIN');
  };

  const renderScreen = () => {
    switch (screen) {
      case 'LOGIN':
        return (
          <LoginScreen 
            onLogin={handleLogin} 
            onNavigateToRegister={() => setScreen('REGISTER')} 
          />
        );
      case 'REGISTER':
        return (
          <RegisterScreen 
            onBack={() => setScreen('LOGIN')} 
            onComplete={() => setScreen('LOGIN')} 
          />
        );
      case 'DASHBOARD':
        return user ? (
          <Dashboard 
            user={user} 
            onLogout={handleLogout} 
            onOpenAI={() => setScreen('AI_ASSISTANT')} 
          />
        ) : null;
      case 'AI_ASSISTANT':
        return user ? (
          <AIAssistant 
            user={user} 
            onBack={() => setScreen('DASHBOARD')} 
          />
        ) : null;
      default:
        return <LoginScreen onLogin={handleLogin} onNavigateToRegister={() => setScreen('REGISTER')} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
      {renderScreen()}
    </div>
  );
};

export default App;
