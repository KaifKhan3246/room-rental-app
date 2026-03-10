import { Link } from 'react-router-dom';
import { Star, MapPin, Users, Wifi, Wind, Car } from 'lucide-react';

const typeColors = {
    pg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    hostel: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    flat: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
    apartment: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
};

const typeLabels = { pg: 'PG', hostel: 'Hostel', flat: 'Flat', apartment: 'Apartment' };

const amenityIcons = { WiFi: Wifi, AC: Wind, Parking: Car };

export default function RoomCard({ room }) {
    const img = room.images?.[0] ||
        `https://placehold.co/400x240/6366f1/ffffff?text=${encodeURIComponent(room.title || 'Room')}`;

    return (
        <Link to={`/rooms/${room._id}`}
            className="group block bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:-translate-y-1">
            {/* Image */}
            <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img src={img} alt={room.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { e.target.src = `https://placehold.co/400x240/6366f1/ffffff?text=Room`; }} />
                {/* Availability badge */}
                <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold ${room.availabilityStatus ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {room.availabilityStatus ? 'Available' : 'Booked'}
                </div>
                {/* Type badge */}
                <div className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold capitalize ${typeColors[room.propertyType] || typeColors.flat}`}>
                    {typeLabels[room.propertyType] || room.propertyType}
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                            {room.title}
                        </h3>
                    </div>
                    <div className="text-right ml-3 shrink-0">
                        <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">₹{room.rentPrice?.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">/day</p>
                    </div>
                </div>

                {/* Location */}
                {room.location?.city && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mb-3">
                        <MapPin className="w-3 h-3" />
                        <span>{room.location.address ? `${room.location.address}, ` : ''}{room.location.city}</span>
                    </div>
                )}

                {/* Capacity & Amenities */}
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3 flex-wrap">
                    {room.roomCapacity && (
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{room.roomCapacity} guests</span>
                    )}
                    {room.amenities?.slice(0, 3).map(a => (
                        <span key={a} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full">{a}</span>
                    ))}
                    {room.amenities?.length > 3 && (
                        <span className="text-indigo-500">+{room.amenities.length - 3}</span>
                    )}
                </div>

                {/* Rating */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            {room.rating > 0 ? Number(room.rating).toFixed(1) : 'New'}
                        </span>
                        {room.totalReviews > 0 && (
                            <span className="text-xs text-gray-400">({room.totalReviews})</span>
                        )}
                    </div>
                    <span className="text-xs text-indigo-500 font-medium group-hover:underline">View Details →</span>
                </div>
            </div>
        </Link>
    );
}
