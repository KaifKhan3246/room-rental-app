import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Users, Star, Wifi, Wind, Car, Calendar, ChevronLeft, Loader2 } from 'lucide-react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const typeLabels = { pg: 'PG', hostel: 'Hostel', flat: 'Flat', apartment: 'Apartment' };
const typeColors = {
    pg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    hostel: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    flat: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
    apartment: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
};

export default function RoomDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');

    useEffect(() => {
        API.get(`/rooms/${id}`)
            .then(res => setRoom(res.data.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [id]);

    const calcDays = () => {
        if (!checkIn || !checkOut) return 0;
        const diff = new Date(checkOut) - new Date(checkIn);
        return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    };

    const total = room ? calcDays() * room.rentPrice : 0;
    const today = new Date().toISOString().split('T')[0];

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
    );
    if (!room) return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
            <span className="text-6xl">🔍</span>
            <p className="text-xl text-gray-700 dark:text-gray-300">Room not found</p>
            <Link to="/rooms" className="text-indigo-500 hover:underline">Back to listings</Link>
        </div>
    );

    const images = room.images?.length ? room.images : [
        `https://placehold.co/800x480/6366f1/ffffff?text=${encodeURIComponent(room.title)}`
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Back */}
                <Link to="/rooms" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-500 transition-colors mb-6">
                    <ChevronLeft className="w-4 h-4" /> Back to listings
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Gallery */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
                            <div className="relative h-72 md:h-96 bg-gray-100 dark:bg-gray-800">
                                <img src={images[activeImg]} alt={room.title}
                                    className="w-full h-full object-cover"
                                    onError={e => e.target.src = 'https://placehold.co/800x480/6366f1/ffffff?text=Room'} />
                                <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-semibold capitalize ${typeColors[room.propertyType] || ''}`}>
                                    {typeLabels[room.propertyType] || room.propertyType}
                                </div>
                                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold ${room.availabilityStatus ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                                    {room.availabilityStatus ? '✓ Available' : '✗ Unavailable'}
                                </div>
                            </div>
                            {images.length > 1 && (
                                <div className="flex gap-2 p-3 overflow-x-auto">
                                    {images.map((img, i) => (
                                        <button key={i} onClick={() => setActiveImg(i)}
                                            className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${activeImg === i ? 'border-indigo-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                                            <img src={img} alt="" className="w-full h-full object-cover"
                                                onError={e => e.target.src = 'https://placehold.co/80x56/6366f1/fff?text=img'} />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Title & basic info */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                            <div className="flex items-start justify-between gap-4 mb-3">
                                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">{room.title}</h1>
                                <div className="text-right shrink-0">
                                    <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">₹{room.rentPrice?.toLocaleString()}</p>
                                    <p className="text-xs text-gray-400">per day</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                                {room.location?.city && (
                                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />
                                        {room.location.address ? `${room.location.address}, ` : ''}{room.location.city}
                                    </span>
                                )}
                                {room.roomCapacity && (
                                    <span className="flex items-center gap-1"><Users className="w-4 h-4" />{room.roomCapacity} guests</span>
                                )}
                                <span className="flex items-center gap-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    {room.rating > 0 ? Number(room.rating).toFixed(1) : 'New'}
                                    {room.totalReviews > 0 && ` (${room.totalReviews} reviews)`}
                                </span>
                            </div>
                            {room.description && (
                                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{room.description}</p>
                            )}
                        </div>

                        {/* Amenities */}
                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                            <h2 className="font-bold text-gray-900 dark:text-white mb-4 text-lg">Amenities</h2>
                            {room.amenities?.length ? (
                                <div className="flex flex-wrap gap-2">
                                    {room.amenities.map(a => (
                                        <span key={a} className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-medium border border-indigo-100 dark:border-indigo-800">
                                            {a}
                                        </span>
                                    ))}
                                </div>
                            ) : <p className="text-gray-400 text-sm">No amenities listed</p>}
                        </div>

                        {/* Owner */}
                        {room.vendorId && (
                            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                                <h2 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">About the Owner</h2>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                                        {room.vendorId.name?.[0]?.toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white">{room.vendorId.businessName || room.vendorId.name}</p>
                                        <p className="text-sm text-gray-500">{room.vendorId.email}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Booking Card */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 p-6">
                            <div className="mb-5">
                                <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">₹{room.rentPrice?.toLocaleString()}</p>
                                <p className="text-gray-400 text-sm">per day</p>
                            </div>

                            <div className="space-y-3 mb-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Check-in</label>
                                    <input type="date" value={checkIn} min={today}
                                        onChange={e => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(''); }}
                                        className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Check-out</label>
                                    <input type="date" value={checkOut} min={checkIn || today}
                                        onChange={e => setCheckOut(e.target.value)}
                                        className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                </div>
                            </div>

                            {calcDays() > 0 && (
                                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 mb-4 space-y-2 text-sm">
                                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                                        <span>₹{room.rentPrice?.toLocaleString()} × {calcDays()} day{calcDays() > 1 ? 's' : ''}</span>
                                        <span>₹{total.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t border-indigo-100 dark:border-indigo-800 pt-2">
                                        <span>Total</span><span>₹{total.toLocaleString()}</span>
                                    </div>
                                </div>
                            )}

                            {user ? (
                                <Link
                                    to={calcDays() > 0 ? `/book/${room._id}?checkIn=${checkIn}&checkOut=${checkOut}` : '#'}
                                    className={`block w-full text-center py-3 rounded-xl font-bold transition-all ${!room.availabilityStatus
                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                            : calcDays() > 0
                                                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:opacity-90 shadow-md'
                                                : 'bg-indigo-100 text-indigo-400 cursor-not-allowed'
                                        }`}>
                                    {!room.availabilityStatus ? 'Not Available' : calcDays() > 0 ? 'Request to Book' : 'Select Dates to Book'}
                                </Link>
                            ) : (
                                <Link to="/login"
                                    className="block w-full text-center py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold hover:opacity-90 shadow-md">
                                    Login to Book
                                </Link>
                            )}

                            <p className="text-xs text-gray-400 text-center mt-3">
                                {room.availabilityStatus ? '✓ Free cancellation before confirmation' : ''}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
