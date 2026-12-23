import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CartProvider } from './context/CartContext';
import { ShowroomProvider } from './context/ShowroomContext';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { MockPaymentPage } from './pages/MockPaymentPage';
import { OrderResultPage } from './pages/OrderResultPage';
import { ProductPage } from './pages/ProductPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ShowroomProvider>
        <CartProvider>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#0B0B0D]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/producto/:handle" element={<ProductPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/pago-simulado" element={<MockPaymentPage />} />
                <Route path="/resultado" element={<OrderResultPage />} />
                <Route path="/terminos" element={<LegalPage doc="terminos" />} />
                <Route
                  path="/cambios-y-devoluciones"
                  element={<LegalPage doc="cambios" />}
                />
                <Route
                  path="/privacidad"
                  element={<LegalPage doc="privacidad" />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <CartDrawer />
          </div>
        </CartProvider>
      </ShowroomProvider>
    </BrowserRouter>
  );
}

export default App;
