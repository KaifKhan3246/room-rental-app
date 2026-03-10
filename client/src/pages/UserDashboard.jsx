import { useState, useEffect } from 'react';
import { Calendar, Clock, X, Loader2 } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

export default function UserDashboard() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = () => {
        API.get('/bookings/my').then(res => setBookings(res.data.data || []))
            .catch(() => { }).finally(() => setLoading(false));
    };

    useEffect(() => { fetchBookings(); }, []);

    const handleCancel = async (bookingId) => {
        if (!confirm('Cancel this booking?')) return;
        try {
            await API.put(`/bookings/${bookingId}/status`, { status: 'cancelled' });
            toast.success('Booking cancelled');
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to cancel');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-16">
            <div className="bg-gradient-to-r from-violet-900 to-indigo-900 py-12 px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-white">{user?.name}</h1>
                            <p className="text-indigo-200 text-sm">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="max-w-5xl mx-auto px-4 mt-8">
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-1">My Bookings</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">Track the status of your room booking requests</p>
                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
                ) : bookings.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">📭</div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No bookings yet</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">Find your perfect room and make your first booking!</p>
                        <a href="/rooms" className="inline-flex px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90">Browse Rooms</a>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map(b => (
                            <div key={b._id} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <img src={b.roomId?.images?.[0] || 'https://placehold.co/80x60/6366f1/fff?text=Room'}
                                        alt={b.roomId?.title} className="w-full sm:w-24 h-16 sm:h-16 rounded-xl object-cover"
                                        onError={e => e.target.src = 'https://placehold.co/80x60/6366f1/fff?text=Room'} />
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h3 className="font-bold text-gray-900 dark:text-white">{b.roomId?.title || 'Room'}</h3>
                                                <p className="text-sm text-gray-500 capitalize">{b.roomId?.propertyType} · {b.roomId?.location?.city}</p>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[b.status]}`}>{b.status}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Check-in: {new Date(b.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Check-out: {new Date(b.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{b.totalDays} days</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-extrabold text-indigo-600 dark:text-indigo-400">₹{b.totalAmount?.toLocaleString()}</p>
                                        {b.status === 'pending' && (
                                            <button onClick={() => handleCancel(b._id)}
                                                className="mt-2 text-xs text-red-500 hover:underline flex items-center gap-1 justify-end">
                                                <X className="w-3 h-3" /> Cancel
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
