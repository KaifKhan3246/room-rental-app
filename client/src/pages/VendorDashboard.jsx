import { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, Check, X, Building2, IndianRupee, Loader2, BarChart3, Calendar } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const PROPERTY_TYPES = ['pg', 'hostel', 'flat', 'apartment'];
const ALL_AMENITIES = ['WiFi', 'AC', 'Parking', 'Kitchen', 'Attached Bathroom', 'Laundry', 'TV', 'Gym', 'Security'];

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

const EMPTY_ROOM = { title: '', description: '', propertyType: 'pg', rentPrice: '', roomCapacity: 1, 'location.city': '', 'location.address': '', amenities: [], images: [], availabilityStatus: true };

export default function VendorDashboard() {
    const { user } = useAuth();
    const [tab, setTab] = useState('rooms');
    const [rooms, setRooms] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY_ROOM);
    const [saving, setSaving] = useState(false);
    const [imageInput, setImageInput] = useState('');

    const fetchRooms = () => API.get('/rooms/vendor/my').then(r => setRooms(r.data.data || [])).catch(() => { });
    const fetchBookings = () => API.get('/bookings/vendor').then(r => setBookings(r.data.data || [])).catch(() => { });

    useEffect(() => {
        Promise.all([fetchRooms(), fetchBookings()]).finally(() => setLoading(false));
    }, []);

    const openAdd = () => { setEditing(null); setForm(EMPTY_ROOM); setImageInput(''); setShowModal(true); };
    const openEdit = (room) => {
        setEditing(room._id);
        setForm({
            title: room.title, description: room.description || '',
            propertyType: room.propertyType, rentPrice: room.rentPrice,
            roomCapacity: room.roomCapacity, 'location.city': room.location?.city || '',
            'location.address': room.location?.address || '',
            amenities: room.amenities || [], images: room.images || [],
            availabilityStatus: room.availabilityStatus,
        });
        setImageInput('');
        setShowModal(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                title: form.title, description: form.description,
                propertyType: form.propertyType, rentPrice: Number(form.rentPrice),
                roomCapacity: Number(form.roomCapacity),
                location: { city: form['location.city'], address: form['location.address'] },
                amenities: form.amenities, images: form.images,
                availabilityStatus: form.availabilityStatus,
            };
            if (editing) {
                await API.put(`/rooms/${editing}`, payload);
                toast.success('Room updated!');
            } else {
                await API.post('/rooms', payload);
                toast.success('Room added!');
            }
            setShowModal(false);
            fetchRooms();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this room?')) return;
        try {
            await API.delete(`/rooms/${id}`);
            toast.success('Room deleted');
            fetchRooms();
        } catch {
            toast.error('Delete failed');
        }
    };

    const handleBookingAction = async (bookingId, status) => {
        try {
            await API.put(`/bookings/${bookingId}/status`, { status });
            toast.success(`Booking ${status}!`);
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Action failed');
        }
    };

    const addImage = () => {
        if (imageInput.trim()) {
            setForm(f => ({ ...f, images: [...f.images, imageInput.trim()] }));
            setImageInput('');
        }
    };
    const toggleAmenity = (a) => setForm(f => ({
        ...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a],
    }));

    const totalEarnings = bookings.filter(b => b.status === 'confirmed').reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const pendingCount = bookings.filter(b => b.status === 'pending').length;

    const tabs = [
        { id: 'rooms', label: 'My Properties', icon: Building2 },
        { id: 'bookings', label: 'Bookings', icon: Calendar, badge: pendingCount || null },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-16">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-900 to-indigo-900 py-10 px-4">
                <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <p className="text-indigo-300 text-sm font-medium">Vendor Dashboard</p>
                        <h1 className="text-2xl font-extrabold text-white">{user?.businessName || user?.name}</h1>
                    </div>
                    <button onClick={openAdd}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 rounded-xl font-bold hover:shadow-lg transition-all text-sm">
                        <PlusCircle className="w-4 h-4" /> Add Room
                    </button>
                </div>
                {/* Stat pills */}
                <div className="max-w-6xl mx-auto flex gap-4 mt-5 flex-wrap">
                    {[
                        { label: 'Total Rooms', value: rooms.length },
                        { label: 'Pending Bookings', value: pendingCount },
                        { label: 'Confirmed Earnings', value: `₹${totalEarnings.toLocaleString()}` },
                    ].map(s => (
                        <div key={s.label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-3">
                            <p className="text-white font-extrabold text-lg">{s.value}</p>
                            <p className="text-indigo-200 text-xs">{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 mt-6">
                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
                    {tabs.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors -mb-px ${tab === t.id ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}>
                            <t.icon className="w-4 h-4" />
                            {t.label}
                            {t.badge && <span className="bg-yellow-500 text-white text-xs px-1.5 py-0.5 rounded-full">{t.badge}</span>}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
                ) : tab === 'rooms' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {rooms.length === 0 ? (
                            <div className="col-span-3 text-center py-16">
                                <div className="text-5xl mb-4">🏠</div>
                                <p className="text-gray-500 dark:text-gray-400 mb-4">No rooms yet. Add your first property!</p>
                                <button onClick={openAdd} className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold hover:opacity-90">Add Room</button>
                            </div>
                        ) : rooms.map(room => (
                            <div key={room._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                <div className="relative h-40 bg-gray-100 dark:bg-gray-800">
                                    <img src={room.images?.[0] || 'https://placehold.co/300x160/6366f1/fff?text=Room'}
                                        alt={room.title} className="w-full h-full object-cover"
                                        onError={e => e.target.src = 'https://placehold.co/300x160/6366f1/fff?text=Room'} />
                                    <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold ${room.availabilityStatus ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'}`}>
                                        {room.availabilityStatus ? 'Available' : 'Unavailable'}
                                    </span>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-900 dark:text-white truncate">{room.title}</h3>
                                    <p className="text-sm text-gray-500 capitalize">{room.propertyType} · {room.location?.city}</p>
                                    <p className="text-indigo-600 dark:text-indigo-400 font-bold mt-1">₹{room.rentPrice?.toLocaleString()}/day</p>
                                    <div className="flex gap-2 mt-3">
                                        <button onClick={() => openEdit(room)}
                                            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 text-xs font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
                                            <Edit className="w-3 h-3" /> Edit
                                        </button>
                                        <button onClick={() => handleDelete(room._id)}
                                            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border border-red-200 dark:border-red-800 text-red-500 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                            <Trash2 className="w-3 h-3" /> Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : tab === 'bookings' ? (
                    <div className="space-y-3">
                        {bookings.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="text-5xl mb-4">📋</div>
                                <p className="text-gray-500 dark:text-gray-400">No bookings received yet.</p>
                            </div>
                        ) : bookings.map(b => (
                            <div key={b._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <h3 className="font-bold text-gray-900 dark:text-white">{b.roomId?.title}</h3>
                                                <p className="text-sm text-gray-500">{b.userId?.name} · {b.userId?.email}</p>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[b.status]}`}>{b.status}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(b.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} → {new Date(b.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {b.totalDays} days
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400">₹{b.totalAmount?.toLocaleString()}</span>
                                        {b.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => handleBookingAction(b._id, 'confirmed')}
                                                    className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors" title="Approve">
                                                    <Check className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleBookingAction(b._id, 'rejected')}
                                                    className="p-2 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors" title="Reject">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Analytics Tab */
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        {[
                            { label: 'Total Bookings', value: bookings.length, color: 'from-violet-500 to-indigo-500' },
                            { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'from-yellow-400 to-orange-400' },
                            { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, color: 'from-green-400 to-teal-500' },
                            { label: 'Rejected', value: bookings.filter(b => b.status === 'rejected').length, color: 'from-red-400 to-rose-500' },
                            { label: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, color: 'from-gray-400 to-gray-500' },
                            { label: 'Total Earnings', value: `₹${totalEarnings.toLocaleString()}`, color: 'from-emerald-500 to-cyan-500' },
                        ].map(s => (
                            <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white shadow-md`}>
                                <p className="text-3xl font-extrabold">{s.value}</p>
                                <p className="text-white/80 text-sm mt-1">{s.label}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add/Edit Room Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 w-full max-w-xl my-8">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                            <h3 className="font-extrabold text-gray-900 dark:text-white">{editing ? 'Edit Room' : 'Add New Room'}</h3>
                            <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                placeholder="Room title *"
                                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                placeholder="Description" rows={2}
                                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                            <div className="grid grid-cols-2 gap-3">
                                <select value={form.propertyType} onChange={e => setForm(f => ({ ...f, propertyType: e.target.value }))}
                                    className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                    {PROPERTY_TYPES.map(t => <option key={t} value={t} className="capitalize">{t.toUpperCase()}</option>)}
                                </select>
                                <input type="number" value={form.rentPrice} onChange={e => setForm(f => ({ ...f, rentPrice: e.target.value }))}
                                    placeholder="Rent price (₹/day) *"
                                    className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input type="number" value={form.roomCapacity} onChange={e => setForm(f => ({ ...f, roomCapacity: e.target.value }))}
                                    placeholder="Capacity (guests)"
                                    className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input value={form['location.city']} onChange={e => setForm(f => ({ ...f, 'location.city': e.target.value }))}
                                    placeholder="City *"
                                    className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <input value={form['location.address']} onChange={e => setForm(f => ({ ...f, 'location.address': e.target.value }))}
                                placeholder="Full address"
                                className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            {/* Amenities */}
                            <div>
                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Amenities</p>
                                <div className="flex flex-wrap gap-2">
                                    {ALL_AMENITIES.map(a => (
                                        <button key={a} type="button" onClick={() => toggleAmenity(a)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${form.amenities.includes(a)
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'}`}>
                                            {a}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {/* Images */}
                            <div>
                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Room Images (URLs)</p>
                                <div className="flex gap-2">
                                    <input value={imageInput} onChange={e => setImageInput(e.target.value)}
                                        placeholder="Paste image URL"
                                        className="flex-1 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                    <button type="button" onClick={addImage}
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">Add</button>
                                </div>
                                {form.images.length > 0 && (
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {form.images.map((img, i) => (
                                            <div key={i} className="relative group w-16 h-12 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                                                <img src={img} alt="" className="w-full h-full object-cover"
                                                    onError={e => e.target.src = 'https://placehold.co/64x48/6366f1/fff?text=img'} />
                                                <button type="button"
                                                    onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                                                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                    <X className="w-3 h-3 text-white" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {/* Availability */}
                            <label className="flex items-center gap-3 cursor-pointer">
                                <div className={`relative w-11 h-6 rounded-full transition-colors ${form.availabilityStatus ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                    onClick={() => setForm(f => ({ ...f, availabilityStatus: !f.availabilityStatus }))}>
                                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.availabilityStatus ? 'translate-x-5' : 'translate-x-0.5'}`} />
                                </div>
                                <span className="text-sm text-gray-700 dark:text-gray-300">{form.availabilityStatus ? 'Available for booking' : 'Not available'}</span>
                            </label>
                        </div>
                        <div className="p-5 border-t border-gray-100 dark:border-gray-800 flex gap-3">
                            <button onClick={() => setShowModal(false)}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleSave} disabled={saving || !form.title || !form.rentPrice}
                                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                {saving ? 'Saving...' : editing ? 'Update Room' : 'Add Room'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
