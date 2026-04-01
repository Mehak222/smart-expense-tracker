const mongoose = require('mongoose');

const transactionSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    amount: { type: Number, required: true },
    type: { type: String, required: true, enum: ['Income', 'Expense'] },
    category: { type: String, required: true },
    date: { type: Date, required: true, default: Date.now },
    description: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
