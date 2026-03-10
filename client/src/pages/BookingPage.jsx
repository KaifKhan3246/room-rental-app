import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, CreditCard, Loader2, Info } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function BookingPage() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [step, setStep] = useState('review');
    const [notes, setNotes] = useState('');

    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');

    const calcDays = () => {
        if (!checkIn || !checkOut) return 0;
        return Math.max(0, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)));
    };
    const days = calcDays();

    useEffect(() => {
        API.get(`/rooms/${id}`).then(res => setRoom(res.data.data))
            .catch(() => toast.error('Room not found'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleBook = async () => {
        setCreating(true);
        try {
            await API.post('/bookings', { roomId: id, startDate: checkIn, endDate: checkOut, notes });
            setStep('done');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        } finally {
            setCreating(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
    );

    if (step === 'done') return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
            <div className="text-7xl mb-2">🎉</div>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white text-center">Booking Request Sent!</h2>
            <p className="text-gray-500 dark:text-gray-400 text-center max-w-md">Your booking request has been received (status: pending). The vendor will review and approve it shortly.</p>
            <button onClick={() => navigate('/dashboard')}
                className="px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-bold hover:opacity-90 shadow-lg">
                View My Bookings
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-10 px-4">
            <div className="max-w-xl mx-auto space-y-4">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Review & Book</h1>

                {/* Room info */}
                {room && (
                    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 flex gap-4">
                        <img src={room.images?.[0] || 'https://placehold.co/96x72/6366f1/fff?text=Room'}
                            alt={room.title} className="w-24 rounded-xl object-cover"
                            onError={e => e.target.src = 'https://placehold.co/96x72/6366f1/fff?text=Room'} />
                        <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{room.title}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{room.location?.city}</p>
                            <span className="capitalize text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full font-medium mt-2 inline-block">{room.propertyType}</span>
                        </div>
                    </div>
                )}

                {/* Dates & Price */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wide">Booking Details</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-gray-600 dark:text-gray-300">
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />Check-in</span>
                            <span className="font-semibold">{checkIn ? new Date(checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 dark:text-gray-300">
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />Check-out</span>
                            <span className="font-semibold">{checkOut ? new Date(checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 dark:text-gray-300">
                            <span>Duration</span><span className="font-semibold">{days} day{days !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 dark:text-gray-300">
                            <span>Rate</span><span>₹{room?.rentPrice?.toLocaleString()}/day</span>
                        </div>
                        <div className="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between font-bold text-gray-900 dark:text-white">
                            <span>Total</span>
                            <span className="text-indigo-600 dark:text-indigo-400">₹{room ? (days * room.rentPrice).toLocaleString() : '—'}</span>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5">
                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">Additional Notes (optional)</label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                        placeholder="Any special requests..."
                        className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                </div>

                <div className="flex items-start gap-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300">
                    <Info className="w-4 h-4 mt-0.5 shrink-0" />
                    <p>Booking status will be <strong>pending</strong> until the vendor approves. No payment is required until confirmed.</p>
                </div>

                <button onClick={handleBook} disabled={creating || !checkIn || !checkOut || days < 1}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg">
                    {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
                    {creating ? 'Sending Request...' : 'Send Booking Request'}
                </button>
            </div>
        </div>
    );
}
