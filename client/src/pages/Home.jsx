import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building2, MapPin, Star, Wifi, Wind, Car, ChevronDown, Loader2 } from 'lucide-react';
import API from '../utils/api';
import RoomCard from '../components/RoomCard';

const PROPERTY_TYPES = ['pg', 'hostel', 'flat', 'apartment'];
const ALL_AMENITIES = ['WiFi', 'AC', 'Parking', 'Kitchen', 'Attached Bathroom', 'Laundry', 'TV', 'Gym', 'Security'];

const HERO_STATS = [
  { value: '10,000+', label: 'Rooms Listed' },
  { value: '5,000+', label: 'Happy Tenants' },
  { value: '500+', label: 'Verified Vendors' },
  { value: '4.8★', label: 'Avg Rating' },
];

export default function Home() {
  const navigate = useNavigate();
  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/rooms?availability=true').then(res => {
      setFeatured((res.data.data || []).slice(0, 6));
    }).catch(() => setFeatured([])).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity) params.set('city', searchCity);
    if (searchType) params.set('propertyType', searchType);
    navigate(`/rooms?${params.toString()}`);
  };

  const features = [
    { icon: Building2, title: 'All Property Types', desc: 'PG, Hostel, Flat, Apartment — everything in one place', color: 'from-violet-500 to-indigo-500' },
    { icon: Star, title: 'Verified Listings', desc: 'Every room verified by our team before listing', color: 'from-yellow-400 to-orange-500' },
    { icon: MapPin, title: 'Prime Locations', desc: 'Rooms near colleges, offices and city centers', color: 'from-sky-500 to-cyan-500' },
    { icon: Wifi, title: 'Modern Amenities', desc: 'Filter by WiFi, AC, parking and more', color: 'from-emerald-500 to-teal-500' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* ─── Hero ─── */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-violet-950 via-indigo-900 to-sky-900">
        {/* Background blobs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white/80 text-sm font-medium">1,200+ rooms available today</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-4">
            Find Your
            <span className="block bg-gradient-to-r from-violet-400 via-pink-400 to-sky-400 bg-clip-text text-transparent pb-2">
              Perfect Room
            </span>
          </h1>
          <p className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto">
            Thousands of PGs, hostels, flats, and apartments waiting for you. Filter by price, amenities, and location — book instantly.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch}
            className="flex flex-col md:flex-row gap-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-3 max-w-2xl mx-auto shadow-2xl">
            <div className="flex-1 flex items-center gap-2 bg-white dark:bg-gray-800 rounded-xl px-4 py-3">
              <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
              <input
                value={searchCity}
                onChange={e => setSearchCity(e.target.value)}
                placeholder="Enter city or area..."
                className="flex-1 bg-transparent text-gray-800 dark:text-white text-sm placeholder-gray-400 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-xl px-4 py-3 min-w-[9rem]">
              <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
              <select
                value={searchType}
                onChange={e => setSearchType(e.target.value)}
                className="flex-1 bg-transparent text-gray-800 dark:text-white text-sm focus:outline-none capitalize"
              >
                <option value="">All Types</option>
                {PROPERTY_TYPES.map(t => <option key={t} value={t} className="capitalize">{t.toUpperCase()}</option>)}
              </select>
            </div>
            <button type="submit"
              className="px-6 py-3 bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold rounded-xl hover:opacity-90 transition-opacity shadow-lg flex items-center justify-center gap-2">
              <Search className="w-4 h-4" /> Search
            </button>
          </form>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-14">
            {HERO_STATS.map(s => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-extrabold text-white">{s.value}</p>
                <p className="text-white/60 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" className="w-full">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" className="fill-white dark:fill-gray-950" />
          </svg>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="how" className="py-20 px-4 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3">Why Choose StayEase?</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Everything you need to find and book a room — fast, safe, and easy.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="group p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white dark:bg-gray-900">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Featured Rooms ─── */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2">Featured Rooms</h2>
              <p className="text-gray-500 dark:text-gray-400">Hand-picked listings from verified landlords</p>
            </div>
            <a href="/rooms" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline text-sm hidden md:block">View all →</a>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map(room => <RoomCard key={room._id} room={room} />)}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-12">No rooms listed yet. <a href="/signup" className="text-indigo-500 underline">Register as Vendor</a> to add rooms.</p>
          )}

          <div className="text-center mt-10 md:hidden">
            <a href="/rooms" className="inline-flex px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition">Browse All Rooms</a>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 px-4 bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">Are you a Property Owner?</h2>
          <p className="text-white/70 text-lg mb-8">List your PG, hostel, flat or apartment on StayEase and reach thousands of tenants today.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/signup" className="px-8 py-4 bg-white text-indigo-700 font-bold rounded-xl hover:shadow-xl transition-all hover:scale-105">List Your Property →</a>
            <a href="/rooms" className="px-8 py-4 border-2 border-white/40 text-white font-bold rounded-xl hover:bg-white/10 transition-all">Browse as Tenant</a>
          </div>
        </div>
      </section>
    </div>
  );
}
