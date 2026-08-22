import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Property3D from './pages/Property3D';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Privacy from './pages/Privacy';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import ProductLanding from './pages/ProductLanding';
import NotFound from './pages/NotFound';

// Wraps the main RoyalCity site pages with the shared Navbar/Footer chrome.
// ProductLanding (the Frontend Task's standalone landing page) is rendered
// outside this wrapper since it defines its own header/footer sections.
function SiteLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/landing" element={<ProductLanding />} />
        <Route path="/" element={<SiteLayout><Home /></SiteLayout>} />
        <Route path="/properties" element={<SiteLayout><Properties /></SiteLayout>} />
        <Route path="/properties/:id" element={<SiteLayout><PropertyDetail /></SiteLayout>} />
        <Route path="/property-3d" element={<SiteLayout><Property3D /></SiteLayout>} />
        <Route path="/about" element={<SiteLayout><About /></SiteLayout>} />
        <Route path="/privacy" element={<SiteLayout><Privacy /></SiteLayout>} />
        <Route path="/faq" element={<SiteLayout><FAQ /></SiteLayout>} />
        <Route path="/blog" element={<SiteLayout><Blog /></SiteLayout>} />
        <Route path="/blog/:slug" element={<SiteLayout><BlogPost /></SiteLayout>} />
        <Route path="*" element={<SiteLayout><NotFound /></SiteLayout>} />
      </Routes>
    </Router>
  );
}

export default App;