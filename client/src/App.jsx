import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import AIChatbot from './components/AIChatbot.jsx';

// Stores
import { useAuthStore } from './store/authStore.js';
import { useCartStore } from './store/cartStore.js';

export default function App() {
  const { getMe, user } = useAuthStore();
  const { getCart } = useCartStore();

  useEffect(() => {
    getMe();
  }, []);

  useEffect(() => {
    if (user) {
      getCart();
    }
  }, [user]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 40px' }}>
        <Outlet />
      </main>

      <AIChatbot />
      <Footer />
    </div>
  );
}
