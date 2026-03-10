import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, X, ChevronDown, Loader2 } from 'lucide-react';
import API from '../utils/api';
import RoomCard from '../components/RoomCard';

const PROPERTY_TYPES = [
    { value: 'pg', label: 'PG' },
    { value: 'hostel', label: 'Hostel' },
    { value: 'flat', label: 'Flat' },
    { value: 'apartment', label: 'Apartment' },
];
const ALL_AMENITIES = ['WiFi', 'AC', 'Parking', 'Kitchen', 'Attached Bathroom', 'Laundry', 'TV', 'Gym', 'Security'];

export default function Rooms() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({
        city: searchParams.get('city') || '',
        propertyType: searchParams.get('propertyType') || '',
        minPrice: '',
        maxPrice: '',
        amenities: [],
        availability: '',
        search: '',
    });

    const fetchRooms = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.city) params.set('city', filters.city);
            if (filters.propertyType) params.set('propertyType', filters.propertyType);
            if (filters.minPrice) params.set('minPrice', filters.minPrice);
            if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
            if (filters.amenities.length) params.set('amenities', filters.amenities.join(','));
            if (filters.availability) params.set('availability', filters.availability);
            if (filters.search) params.set('search', filters.search);
            const { data } = await API.get(`/rooms?${params.toString()}`);
            setRooms(data.data || []);
        } catch {
            setRooms([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { fetchRooms(); }, [fetchRooms]);

    const toggleAmenity = (a) => {
        setFilters(f => ({
            ...f,
            amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a],
        }));
    };

    const clearFilters = () => {
        setFilters({ city: '', propertyType: '', minPrice: '', maxPrice: '', amenities: [], availability: '', search: '' });
        setSearchParams({});
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-16">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-900 to-indigo-900 py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">Browse Rooms</h1>
                    <p className="text-indigo-200">Discover PGs, hostels, flats and apartments near you</p>
                    {/* Search */}
                    <div className="mt-6 flex gap-3 max-w-xl">
                        <div className="flex-1 flex items-center gap-2 bg-white dark:bg-gray-800 rounded-xl px-4 py-3">
                            <Search className="w-4 h-4 text-gray-400" />
                            <input
                                value={filters.search}
                                onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                                placeholder="Search by title..."
                                className="flex-1 bg-transparent text-gray-800 dark:text-white text-sm placeholder-gray-400 focus:outline-none"
                            />
                        </div>
                        <button onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2 px-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-colors text-sm font-medium">
                            <SlidersHorizontal className="w-4 h-4" /> Filters
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 mt-8">
                {/* Filter Panel */}
                {showFilters && (
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 mb-6 animate-fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            {/* City */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">City</label>
                                <div className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    <input value={filters.city}
                                        onChange={e => setFilters(f => ({ ...f, city: e.target.value }))}
                                        placeholder="e.g. Mumbai"
                                        className="flex-1 bg-transparent text-sm text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none" />
                                </div>
                            </div>
                            {/* Property Type */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Property Type</label>
                                <select value={filters.propertyType}
                                    onChange={e => setFilters(f => ({ ...f, propertyType: e.target.value }))}
                                    className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value="">All Types</option>
                                    {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </select>
                            </div>
                            {/* Min Price */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Min Price (₹/day)</label>
                                <input type="number" value={filters.minPrice}
                                    onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                                    placeholder="0"
                                    className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            {/* Max Price */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Max Price (₹/day)</label>
                                <input type="number" value={filters.maxPrice}
                                    onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                                    placeholder="10000"
                                    className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                        </div>
                        {/* Amenities */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Amenities</label>
                            <div className="flex flex-wrap gap-2">
                                {ALL_AMENITIES.map(a => (
                                    <button key={a} onClick={() => toggleAmenity(a)}
                                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${filters.amenities.includes(a)
                                            ? 'bg-indigo-600 text-white border-indigo-600'
                                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-indigo-400'}`}>
                                        {a}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {/* Clear */}
                        <button onClick={clearFilters}
                            className="mt-4 text-sm text-red-500 hover:underline flex items-center gap-1">
                            <X className="w-3 h-3" /> Clear all filters
                        </button>
                    </div>
                )}

                {/* Results */}
                <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {loading ? 'Searching...' : `${rooms.length} room${rooms.length !== 1 ? 's' : ''} found`}
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
                ) : rooms.length === 0 ? (
                    <div className="text-center py-24">
                        <div className="text-6xl mb-4">🏠</div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No rooms found</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">Try adjusting your filters</p>
                        <button onClick={clearFilters} className="text-indigo-500 hover:underline">Clear all filters</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map(room => <RoomCard key={room._id} room={room} />)}
                    </div>
                )}
            </div>
        </div>
    );
}
