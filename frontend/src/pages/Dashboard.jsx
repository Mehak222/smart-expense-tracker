import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/insights', config);
                setInsights(data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchInsights();
    }, [user]);

    if (loading) return <div className="text-gray-400">Loading dashboard...</div>;
    if (!insights) return <div className="text-red-400">Failed to load insights</div>;

    const pieData = Object.keys(insights.categoryBreakdown).map(key => ({
        name: key,
        value: insights.categoryBreakdown[key]
    }));

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-100">Dashboard Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex items-center gap-4 hover:border-gray-700 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                        <ArrowUpCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Total Income</p>
                        <h3 className="text-2xl font-bold text-gray-100">${insights.totalIncome.toFixed(2)}</h3>
                    </div>
                </div>
                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex items-center gap-4 hover:border-gray-700 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                        <ArrowDownCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Total Expenses</p>
                        <h3 className="text-2xl font-bold text-gray-100">${insights.totalExpense.toFixed(2)}</h3>
                    </div>
                </div>
                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex items-center gap-4 hover:border-gray-700 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Net Savings</p>
                        <h3 className="text-2xl font-bold text-gray-100">${insights.netSavings.toFixed(2)}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                    <h2 className="text-lg font-bold text-gray-100 mb-4">Expense by Category</h2>
                    {pieData.length > 0 ? (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px' }} itemStyle={{ color: '#F3F4F6' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 py-10 text-center">No expense data available</p>
                    )}
                </div>
                
                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl flex flex-col">
                    <h2 className="text-lg font-bold text-gray-100 mb-4">Smart Alerts</h2>
                    <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar">
                        {insights.insights && insights.insights.length > 0 ? (
                            insights.insights.map((insight, idx) => (
                                <div key={idx} className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-start gap-3 text-blue-300">
                                    <span className="text-xl">💡</span>
                                    <p className="text-sm font-medium leading-relaxed">{insight}</p>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 italic">Gathering more data for personalized alerts...</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
