# Smart Expense Tracker with AI Insights 🚀

A modern, full-stack web application designed for tracking, analyzing, and gaining intelligent insights into financial transactions. Features a dark-mode premium UI, secure authentication, and AI-powered document parsing.

## 🌟 Key Features

- **Full-Stack Architecture:** Node.js/Express backend coupled with a React/Vite frontend.
- **Secure Authentication:** JWT-based user login and registration to ensure isolated, private data logic.
- **Interactive Dashboard:** Beautiful metrics visualization using Recharts (Pie charts and Bar trends).
- **Smart Insights:** Custom anomaly detection and personalized threshold alerts for spending habits.
- **Document Processing (OCR + LLM):** Upload bank statements or receipts to automatically extract structured JSON data using Tesseract and generative AI (Gemini).

## 🛠️ Tech Stack

- **Frontend:** React.js, Tailwind CSS v4, Lucide React, Recharts, Vite.
- **Backend:** Node.js, Express.js, Mongoose.
- **Database:** MongoDB.
- **AI/ML:** `@google/genai` (Gemini 2.5), `tesseract.js`, `pdf-parse`.

## ⚙️ How to Run Locally

### Requirements
- Node.js (v18+ recommended)
- A running local instance of MongoDB on `mongodb://localhost:27017`

### 1. Setup Backend
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (Create a `.env` file):
   ```env
   # Optional: Add this to unlock real AI parsing instead of mock data
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the server:
   ```bash
   npm start
   ```

### 2. Setup Frontend
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   
Navigate your browser to `http://localhost:5173`. Create an account and start tracking!

## 📄 License
This project is open-source and free to use.
