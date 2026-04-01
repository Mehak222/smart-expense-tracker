import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);

    return (
        <header className="h-16 border-b border-gray-800 bg-gray-900 flex items-center justify-between px-6 z-10 w-full">
            <div className="md:hidden">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">SmartExpense</h1>
            </div>
            <div className="hidden md:block text-gray-400 font-medium">
                Welcome back, <span className="text-gray-200">{user?.name}</span>
            </div>
            <div className="flex items-center gap-4">
                <button
                    onClick={logout}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </div>
        </header>
    );
};

export default Navbar;
