const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user.id });
        
        let totalIncome = 0;
        let totalExpense = 0;
        const categoryBreakdown = {};
        
        transactions.forEach(t => {
            if (t.type === 'Income') totalIncome += t.amount;
            if (t.type === 'Expense') {
                totalExpense += t.amount;
                categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
            }
        });

        const netSavings = totalIncome - totalExpense;
        const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

        const insights = [];
        if (savingsRate < 10 && savingsRate > 0) {
            insights.push('Your savings rate is below 10%. Consider reducing non-essential expenses.');
        } else if (savingsRate < 0) {
            insights.push('You are spending more than you earn! Action required to avoid debt.');
        } else if (savingsRate >= 20) {
            insights.push(`Great job! Your savings rate is ${savingsRate.toFixed(1)}%.`);
        }

        const maxCategory = Object.keys(categoryBreakdown).reduce((a, b) => categoryBreakdown[a] > categoryBreakdown[b] ? a : b, null);
        if (maxCategory) {
            insights.push(`Your highest spending category is ${maxCategory} ($${categoryBreakdown[maxCategory].toFixed(2)}).`);
        }

        res.json({
            totalIncome,
            totalExpense,
            netSavings,
            savingsRate,
            categoryBreakdown,
            insights
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
