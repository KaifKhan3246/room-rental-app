import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Rooms from './pages/Rooms';
import RoomDetail from './pages/RoomDetail';
import BookingPage from './pages/BookingPage';
import UserDashboard from './pages/UserDashboard';
import VendorDashboard from './pages/VendorDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
                        <Toaster position="top-center" reverseOrder={false} />
                        <Navbar />
                        <main className="flex-grow pt-16">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/signup" element={<Signup />} />
                                <Route path="/rooms" element={<Rooms />} />
                                <Route path="/rooms/:id" element={<RoomDetail />} />

                                {/* Protected Routes */}
                                <Route path="/book/:id" element={
                                    <ProtectedRoute><BookingPage /></ProtectedRoute>
                                } />
                                <Route path="/dashboard" element={
                                    <ProtectedRoute allowedRoles={['user', 'admin']}>
                                        <UserDashboard />
                                    </ProtectedRoute>
                                } />
                                <Route path="/vendor" element={
                                    <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                                        <VendorDashboard />
                                    </ProtectedRoute>
                                } />
                                <Route path="/admin" element={
                                    <ProtectedRoute allowedRoles={['admin']}>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                } />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
