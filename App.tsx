
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { Home } from './pages/Home.tsx';
import { Dashboard } from './pages/Dashboard.tsx';
import { Advocates } from './pages/Advocates.tsx';
import { LegalAssistant } from './pages/LegalAssistant.tsx';
import { Auth } from './pages/Auth.tsx';
import { Profile } from './pages/Profile.tsx';
import { User, Case, Advocate } from './types.ts';
import { MessageCircle } from 'lucide-react';

// --- TOAST COMPONENT FOR WHATSAPP MOCK ---
const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <div className="fixed bottom-4 right-4 bg-[#25D366] text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3 z-[100] animate-bounce-in border border-green-400">
        <MessageCircle className="h-6 w-6" />
        <div>
            <p className="font-bold text-sm">WhatsApp Notification</p>
            <p className="text-sm">{message}</p>
        </div>
        <button onClick={onClose} className="ml-4 text-white hover:text-green-100 font-bold">✕</button>
    </div>
);

function App() {
  // Initialize state from LocalStorage if available
  const [currentPage, setCurrentPage] = useState('home');
  
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('nyaya_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [cases, setCases] = useState<Case[]>(() => {
    const saved = localStorage.getItem('nyaya_cases');
    return saved ? JSON.parse(saved) : [];
  });

  const [advocates, setAdvocates] = useState<Advocate[]>(() => {
    const saved = localStorage.getItem('nyaya_advocates');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Toast State
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => {
    localStorage.setItem('nyaya_cases', JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    localStorage.setItem('nyaya_advocates', JSON.stringify(advocates));
  }, [advocates]);

  useEffect(() => {
    if (currentUser) {
        localStorage.setItem('nyaya_currentUser', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('nyaya_currentUser');
    }
  }, [currentUser]);


  const sendWhatsappNotification = (msg: string) => {
    setToastMsg(msg);
    // Auto hide after 5 seconds
    setTimeout(() => setToastMsg(null), 5000);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    
    // If the logging-in user is an Advocate, manage the global advocate list
    if (user.role === 'Advocate') {
        setAdvocates(prev => {
            const exists = prev.some(a => a.id === user.id);
            if (exists) {
                // Update existing advocate record in case details changed during login/reg
                return prev.map(a => a.id === user.id ? {
                    ...a,
                    name: user.name,
                    specialization: user.specialization || a.specialization,
                    location: user.location || a.location,
                    image: user.image || a.image
                } : a);
            } else {
                // Add new advocate
                const newAdvocate: Advocate = {
                    id: user.id,
                    name: user.name,
                    specialization: user.specialization || 'General',
                    experience: user.experience || 0,
                    location: user.location || 'India',
                    verified: user.verified || false,
                    rating: user.rating || 0,
                    casesWon: user.casesWon || 0,
                    image: user.image || `https://ui-avatars.com/api/?name=${user.name}&background=random`
                };
                return [...prev, newAdvocate];
            }
        });
    }

    setCurrentPage('dashboard');
    sendWhatsappNotification(`Welcome ${user.name}! You are logged in successfully.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('home');
    localStorage.removeItem('nyaya_currentUser');
    sendWhatsappNotification("Logged out successfully.");
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    
    // If advocate, update public listing
    if (updatedUser.role === 'Advocate') {
        setAdvocates(prev => prev.map(a => a.id === updatedUser.id ? {
            ...a,
            name: updatedUser.name,
            location: updatedUser.location || a.location,
            specialization: updatedUser.specialization || a.specialization
        } : a));
    }

    // Update names in cases (optional consistency check)
    setCases(prev => prev.map(c => {
        let newCase = { ...c };
        if (c.clientId === updatedUser.id) newCase.clientName = updatedUser.name;
        if (c.advocateId === updatedUser.id) newCase.advocateName = updatedUser.name;
        return newCase;
    }));

    sendWhatsappNotification("Profile updated successfully!");
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home setPage={(page) => {
            if (page === 'dashboard' && !currentUser) {
                setCurrentPage('auth');
            } else {
                setCurrentPage(page);
            }
        }} />;
      case 'auth':
        return <Auth onLogin={handleLogin} />;
      case 'dashboard':
        return currentUser ? (
            <Dashboard 
                currentUser={currentUser} 
                cases={cases} 
                setCases={setCases} 
                sendWhatsappNotification={sendWhatsappNotification}
                availableAdvocates={advocates}
            />
        ) : <Auth onLogin={handleLogin} />;
      case 'advocates':
        return <Advocates advocates={advocates} />;
      case 'assistant':
        return <LegalAssistant />;
      case 'profile':
        return currentUser ? <Profile user={currentUser} onUpdate={handleProfileUpdate} /> : <Auth onLogin={handleLogin} />;
      default:
        return <Home setPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      
      <main>
        {renderPage()}
      </main>
      
      {/* Toast Notification */}
      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg(null)} />}

      {/* Footer */}
      {currentPage !== 'assistant' && (
        <footer className="bg-law-900 text-white py-12 border-t border-law-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                    <div className="text-xl font-serif font-bold mb-4">Nyaya<span className="text-gold-500">Setu</span></div>
                    <p className="text-law-300 text-sm">Bridging the gap between citizens and justice through technology.</p>
                </div>
                <div>
                    <h4 className="font-bold mb-4 text-law-100">Quick Links</h4>
                    <ul className="space-y-2 text-sm text-law-300">
                        <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('home')}>Home</li>
                        <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('dashboard')}>File Case</li>
                        <li className="hover:text-white cursor-pointer" onClick={() => setCurrentPage('advocates')}>Find Lawyer</li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold mb-4 text-law-100">Legal Resources</h4>
                    <ul className="space-y-2 text-sm text-law-300">
                        <li>Constitution of India</li>
                        <li>Bharatiya Nyaya Sanhita</li>
                        <li>Digital Courts Initiative</li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold mb-4 text-law-100">Contact</h4>
                    <p className="text-sm text-law-300">support@nyayasetu.in</p>
                    <p className="text-sm text-law-300">+91 11-2345-6789</p>
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-law-800 text-center text-xs text-law-400">
                © {new Date().getFullYear()} NyayaSetu. All rights reserved. Government of India compliant data security.
            </div>
        </footer>
      )}
    </div>
  );
}

export default App;
