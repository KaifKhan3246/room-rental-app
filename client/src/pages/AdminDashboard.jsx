import { useState, useEffect } from 'react';
import { Users, Building2, Calendar, ShieldCheck, TrendingUp, Check, X, Ban, Loader2 } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

export default function AdminDashboard() {
    const [tab, setTab] = useState('analytics');
    const [analytics, setAnalytics] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAll = () => {
        Promise.all([
            API.get('/admin/analytics').then(r => setAnalytics(r.data.data)),
            API.get('/admin/vendors').then(r => setVendors(r.data.data || [])),
            API.get('/admin/users').then(r => setUsers(r.data.data || [])),
            API.get('/admin/bookings').then(r => setBookings(r.data.data || [])),
        ]).finally(() => setLoading(false));
    };

    useEffect(() => { fetchAll(); }, []);

    const handleApproveVendor = async (id, isApproved) => {
        try {
            await API.put(`/admin/vendors/${id}/approve`, { isApproved });
            toast.success(isApproved ? 'Vendor approved' : 'Vendor rejected');
            fetchAll();
        } catch { toast.error('Action failed'); }
    };

    const handleToggleUser = async (id) => {
        try {
            await API.put(`/admin/users/${id}/toggle`);
            toast.success('User status updated');
            fetchAll();
        } catch { toast.error('Action failed'); }
    };

    const tabs = [
        { id: 'analytics', label: 'Analytics', icon: TrendingUp },
        { id: 'vendors', label: 'Vendors', icon: ShieldCheck, badge: vendors.filter(v => !v.isApproved).length || null },
        { id: 'users', label: 'Users', icon: Users },
        { id: 'bookings', label: 'All Bookings', icon: Calendar },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-16">
            <div className="bg-gradient-to-r from-slate-900 via-gray-900 to-indigo-950 py-10 px-4">
                <div className="max-w-7xl mx-auto">
                    <p className="text-indigo-300 text-sm font-medium">Admin Panel</p>
                    <h1 className="text-2xl font-extrabold text-white">StayEase Admin Dashboard</h1>
                    {analytics && (
                        <div className="flex gap-4 mt-5 flex-wrap">
                            {[
                                { label: 'Users', value: analytics.totalUsers },
                                { label: 'Vendors', value: analytics.totalVendors },
                                { label: 'Rooms', value: analytics.totalRooms },
                                { label: 'Bookings', value: analytics.totalBookings },
                                { label: 'Revenue', value: `₹${analytics.totalRevenue?.toLocaleString()}` },
                            ].map(s => (
                                <div key={s.label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-3">
                                    <p className="text-white font-extrabold text-lg">{s.value}</p>
                                    <p className="text-indigo-200 text-xs">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 mt-6">
                <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
                    {tabs.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors -mb-px whitespace-nowrap ${tab === t.id ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}>
                            <t.icon className="w-4 h-4" />
                            {t.label}
                            {t.badge ? <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{t.badge}</span> : null}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
                ) : tab === 'analytics' ? (
                    <div>
                        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Bookings</h2>
                        <div className="space-y-3">
                            {analytics?.recentBookings?.length ? analytics.recentBookings.map(b => (
                                <div key={b._id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white text-sm">{b.roomId?.title || 'Deleted Room'}</p>
                                        <p className="text-xs text-gray-500">{b.userId?.name} · {new Date(b.createdAt).toLocaleDateString('en-IN')}</p>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[b.status]}`}>{b.status}</span>
                                </div>
                            )) : <p className="text-gray-400 text-sm">No recent bookings</p>}
                        </div>
                    </div>
                ) : tab === 'vendors' ? (
                    <div className="space-y-3">
                        {vendors.length === 0 ? <p className="text-gray-400 text-sm">No vendors yet.</p> :
                            vendors.map(v => (
                                <div key={v._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                                                {v.name[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white">{v.name}</p>
                                                <p className="text-xs text-gray-500">{v.email}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-500 mt-2">{v.businessName || 'No business name'}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${v.isApproved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'}`}>
                                            {v.isApproved ? '✓ Approved' : '⏳ Pending'}
                                        </span>
                                        {!v.isApproved ? (
                                            <button onClick={() => handleApproveVendor(v._id, true)}
                                                className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold hover:bg-green-600 transition-colors">
                                                <Check className="w-3 h-3" /> Approve
                                            </button>
                                        ) : (
                                            <button onClick={() => handleApproveVendor(v._id, false)}
                                                className="flex items-center gap-1 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">
                                                <X className="w-3 h-3" /> Reject
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                    </div>
                ) : tab === 'users' ? (
                    <div className="space-y-3">
                        {users.length === 0 ? <p className="text-gray-400 text-sm">No users yet.</p> :
                            users.map(u => (
                                <div key={u._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center text-white text-sm font-bold">
                                            {u.name[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{u.name}</p>
                                            <p className="text-xs text-gray-500">{u.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                                            {u.isActive ? 'Active' : 'Blocked'}
                                        </span>
                                        <button onClick={() => handleToggleUser(u._id)}
                                            className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                            <Ban className="w-3 h-3" /> {u.isActive ? 'Block' : 'Unblock'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {bookings.length === 0 ? <p className="text-gray-400 text-sm">No bookings yet.</p> :
                            bookings.map(b => (
                                <div key={b._id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{b.roomId?.title || 'Deleted Room'}</p>
                                            <p className="text-xs text-gray-500">
                                                {b.userId?.name} → Vendor: {b.vendorId?.name || b.vendorId?.businessName} · {new Date(b.startDate).toLocaleDateString('en-IN')} – {new Date(b.endDate).toLocaleDateString('en-IN')}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400">₹{b.totalAmount?.toLocaleString()}</span>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[b.status]}`}>{b.status}</span>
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
