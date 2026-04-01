import { NavLink } from 'react-router-dom';
import { Home, List, UploadCloud, PieChart } from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { path: '/', label: 'Dashboard', icon: Home },
        { path: '/transactions', label: 'Transactions', icon: List },
        { path: '/upload', label: 'Upload Statement', icon: UploadCloud },
        { path: '/insights', label: 'Insights', icon: PieChart }
    ];

    return (
        <aside className="w-64 bg-gray-900 border-r border-gray-800 hidden md:flex flex-col h-screen">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">SmartExpense</h1>
            </div>
            <nav className="flex-1 mt-6 px-4 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                    isActive
                                        ? 'bg-blue-600/20 text-blue-400'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                                }`
                            }
                        >
                            <Icon size={20} />
                            <span className="font-medium">{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
};

export default Sidebar;
