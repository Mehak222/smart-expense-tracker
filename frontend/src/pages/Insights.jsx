import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line, CartesianGrid } from 'recharts';

const Insights = () => {
    const { user } = useContext(AuthContext);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/transactions', config);
                setTransactions(data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchTransactions();
    }, [user]);

    if (loading) return <div className="text-gray-400">Loading insights...</div>;

    const expensesOnly = transactions.filter(t => t.type === 'Expense');
    
    const monthlyData = {};
    transactions.forEach(t => {
        const d = new Date(t.date);
        const monthYear = `${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = { month: monthYear, Income: 0, Expense: 0 };
        }
        monthlyData[monthYear][t.type] += t.amount;
    });

    const trendData = Object.values(monthlyData).sort((a,b) => new Date(`1 ${a.month}`) - new Date(`1 ${b.month}`));

    const categoryTotalMap = {};
    expensesOnly.forEach(t => {
        categoryTotalMap[t.category] = (categoryTotalMap[t.category] || 0) + t.amount;
    });
    const categoryBarData = Object.keys(categoryTotalMap).map(k => ({
        category: k,
        amount: categoryTotalMap[k]
    })).sort((a,b) => b.amount - a.amount);


    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-gray-100">Advanced Analytics</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                    <h2 className="text-lg font-bold text-gray-100 mb-6">Income vs Expense Trend</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis dataKey="month" stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} axisLine={false} tickLine={false} />
                                <YAxis stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                                <Tooltip
                                    cursor={{fill: '#1f2937'}}
                                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                                    itemStyle={{ color: '#F3F4F6', fontWeight: 500 }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
                                <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                    <h2 className="text-lg font-bold text-gray-100 mb-6">Highest Spending Categories</h2>
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={categoryBarData} margin={{ top: 20, right: 30, left: 20, bottom: 30 }}>
                                <CartesianGrid strokeDasharray="1 1" stroke="#374151" vertical={false} />
                                <XAxis dataKey="category" stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} axisLine={false} tickLine={false} angle={-45} textAnchor="end" />
                                <YAxis stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                                    itemStyle={{ color: '#3b82f6', fontWeight: 500 }}
                                />
                                <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={4} dot={{ r: 6, fill: '#3b82f6', stroke: '#1f2937', strokeWidth: 2 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            
            <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                 <h2 className="text-lg font-bold text-gray-100 mb-4 text-orange-400">Potential Anomalies</h2>
                 <p className="text-gray-400 mb-6 text-sm">Transactions that are higher than 150% of your average expense.</p>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                     {(() => {
                         const avg = expensesOnly.reduce((sum, t) => sum + t.amount, 0) / (expensesOnly.length || 1);
                         const threshold = avg * 1.5;
                         const anomalies = expensesOnly.filter(t => t.amount > threshold).sort((a,b) => b.amount - a.amount).slice(0, 6);
                         
                         if (anomalies.length === 0) return <p className="text-gray-500">No unusual spending detected.</p>;
                         
                         return anomalies.map((item, idx) => (
                              <div key={idx} className="bg-gray-950 border border-red-500/20 p-4 rounded-xl flex justify-between items-center relative overflow-hidden">
                                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-red-500 to-orange-500"></div>
                                  <div>
                                      <p className="font-bold text-gray-200">{item.description}</p>
                                      <p className="text-sm text-gray-400">{new Date(item.date).toLocaleDateString()} &middot; {item.category}</p>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-lg font-bold text-red-400">${item.amount.toFixed(2)}</p>
                                  </div>
                              </div>
                         ));
                     })()}
                 </div>
            </div>
        </div>
    );
};

export default Insights;
