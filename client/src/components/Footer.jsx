import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-gray-950 text-gray-400 border-t border-gray-800">
            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-extrabold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">StayEase</span>
                        </div>
                        <p className="text-sm leading-relaxed">Find your perfect room — PG, hostel, flat or apartment. Verified listings, instant booking.</p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Quick Links</h4>
                        <ul className="space-y-2 text-sm">
                            {[{ label: 'Browse Rooms', to: '/rooms' }, { label: 'How it Works', to: '/#how' }, { label: 'Login', to: '/login' }, { label: 'Sign Up', to: '/signup' }].map(l => (
                                <li key={l.label}><Link to={l.to} className="hover:text-indigo-400 transition-colors">{l.label}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* For Vendors */}
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">For Property Owners</h4>
                        <ul className="space-y-2 text-sm">
                            {[{ label: 'List Your Property', to: '/signup' }, { label: 'Vendor Dashboard', to: '/vendor' }, { label: 'Manage Bookings', to: '/vendor' }].map(l => (
                                <li key={l.label}><Link to={l.to} className="hover:text-indigo-400 transition-colors">{l.label}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Contact</h4>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-indigo-400" />support@stayease.in</li>
                            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-indigo-400" />+91 98765 43210</li>
                            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-indigo-400" />Mumbai, India</li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
                    <p>© {new Date().getFullYear()} StayEase. All rights reserved.</p>
                    <p className="flex items-center gap-1">Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> in India</p>
                </div>
            </div>
        </footer>
    );
}
