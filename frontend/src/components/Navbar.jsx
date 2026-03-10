import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, LogOut, LayoutDashboard, History, ShieldCheck, Settings, Menu, X } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false);
        navigate('/login');
    };

    const NavLinks = () => (
        <>
            {user && (
                <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                </Link>
            )}

            <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium transition flex items-center gap-1">
                Products
            </Link>

            {user ? (
                <>
                    <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                        <Settings className="w-4 h-4" />
                        Admin
                    </Link>
                    <Link to="/admin/returns" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                        <History className="w-4 h-4" />
                        Returns
                    </Link>
                    <Link to="/admin/history" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                        <History className="w-4 h-4" />
                        Stock History
                    </Link>
                    <Link to="/admin/order-history" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                        <History className="w-4 h-4" />
                        Order History
                    </Link>
                    {user.role === 'superadmin' && (
                        <Link to="/admin/manage" onClick={() => setIsMenuOpen(false)} className="text-slate-600 hover:text-indigo-600 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-4 h-4" />
                            Manage Admins
                        </Link>
                    )}
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition w-full md:w-auto justify-center"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </>
            ) : (
                <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition text-center"
                >
                    Admin Login
                </Link>
            )}
        </>
    );

    return (
        <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
                    <Package className="w-6 h-6" />
                    <span>IMS Pro</span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-6">
                    <NavLinks />
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="md:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition"
                >
                    {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Nav Dropdown */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-b border-slate-200 px-4 py-6 space-y-4 flex flex-col shadow-xl">
                    <NavLinks />
                </div>
            )}
        </nav>
    );
};

export default Navbar;
