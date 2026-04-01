const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');
const Tesseract = require('tesseract.js');
const { GoogleGenAI } = require('@google/genai');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const path = require('path');

const upload = multer({ dest: 'uploads/' });

router.post('/', protect, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const ext = path.extname(req.file.originalname).toLowerCase();
        let extractedText = '';

        if (ext === '.pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdfParse(dataBuffer);
            extractedText = data.text;
        } else {
            const result = await Tesseract.recognize(filePath, 'eng');
            extractedText = result.data.text;
        }

        fs.unlinkSync(filePath);

        if (!process.env.GEMINI_API_KEY) {
            console.warn('GEMINI_API_KEY not found. Using mock extracted data.');
            return res.json({
                transactions: [
                    { date: new Date().toISOString(), description: 'Mock Grocery Store', type: 'Expense', amount: 45.5, category: 'Food' },
                    { date: new Date().toISOString(), description: 'Mock Salary Deposit', type: 'Income', amount: 3000, category: 'Others' }
                ]
            });
        }

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `Extract transactions from the following bank statement text. Return JSON matching: [{ "date": "ISO string", "description": "string", "type": "Income" | "Expense", "amount": number, "category": "Food" | "Travel" | "Rent" | "Shopping" | "Entertainment" | "Others" }]. Only return the raw JSON array.\n\nText: ${extractedText}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });

        let jsonString = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const transactions = JSON.parse(jsonString);

        res.json({ transactions });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error processing document', details: error.message });
    }
});

module.exports = router;
