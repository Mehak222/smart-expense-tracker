import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Layout = () => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div className="min-h-screen bg-gray-900 flex justify-center items-center text-white">Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col w-full h-full relative">
                <Navbar />
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8 custom-scrollbar">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
