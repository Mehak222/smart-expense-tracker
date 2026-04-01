import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { UploadCloud, FileText, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UploadStatement = () => {
    const { user } = useContext(AuthContext);
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');
    const [parsedData, setParsedData] = useState(null);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setStatus('idle');
            setParsedData(null);
            setMessage('');
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            setFile(e.dataTransfer.files[0]);
            setStatus('idle');
            setParsedData(null);
            setMessage('');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setStatus('processing');
        setMessage('Uploading and extracting text using OCR and LLM...');

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${user.token}`
                }
            };
            
            const { data } = await axios.post('http://localhost:5000/api/upload', formData, config);
            
            setParsedData(data.transactions);
            setStatus('done');
            setMessage(`Successfully parsed ${data.transactions.length} transactions.`);
            
        } catch (err) {
            console.error(err);
            setStatus('error');
            setMessage(err.response?.data?.message || 'Error processing document');
        }
    };

    const importTransactions = async () => {
        if (!parsedData || parsedData.length === 0) return;
        
        setStatus('uploading');
        setMessage('Importing transactions to database...');

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            
            for (const t of parsedData) {
                await axios.post('http://localhost:5000/api/transactions', {
                    amount: Number(t.amount),
                    type: t.type,
                    category: t.category,
                    description: t.description,
                    date: t.date || new Date().toISOString()
                }, config);
            }
            
            setMessage('All transactions imported successfully!');
            setTimeout(() => {
                navigate('/transactions');
            }, 1000);
            
        } catch (err) {
            console.error(err);
            setStatus('error');
            setMessage('Error saving transactions to database.');
        }
    };


    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-100">Upload Bank Statement</h1>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl h-fit">
                    <p className="text-gray-400 mb-6">Upload an image or PDF of your bank statement or receipt. Our AI will automatically extract and categorize the transactions.</p>
                    
                    <div 
                        className={`mt-2 flex justify-center rounded-2xl border-2 border-dashed px-6 py-20 transition-colors ${file ? 'border-blue-500 bg-blue-500/5' : 'border-gray-700 bg-gray-950 hover:bg-gray-900'}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                    >
                        <div className="text-center">
                            {file ? <FileText className="mx-auto h-12 w-12 text-blue-500" /> : <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />}
                            <div className="mt-4 flex flex-col items-center justify-center text-sm leading-6 text-gray-400">
                                {file ? (
                                    <div className="flex flex-col items-center">
                                        <p className="font-semibold text-blue-400">{file.name}</p>
                                        <p className="text-xs mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                        <button 
                                            onClick={() => { setFile(null); setStatus('idle'); setParsedData(null); }} 
                                            className="mt-3 text-red-400 hover:text-red-300 transition-colors text-xs font-medium cursor-pointer"
                                        >
                                            Remove file
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <label htmlFor="file-upload" className="relative cursor-pointer rounded-md bg-transparent font-semibold text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 hover:text-blue-400">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" ref={fileInputRef} className="sr-only" onChange={handleFileChange} accept=".pdf,image/png,image/jpeg,image/webp" />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </>
                                )}
                            </div>
                            {!file && <p className="text-xs leading-5 text-gray-500 mt-2">PDF, PNG, JPG up to 10MB</p>}
                        </div>
                    </div>

                    <div className="mt-6">
                        <button
                            onClick={handleUpload}
                            disabled={!file || status === 'processing'}
                            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white transition-colors cursor-pointer
                                ${!file || status === 'processing' ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500'}`}
                        >
                            {status === 'processing' ? 'Processing...' : 'Extract Data'}
                        </button>
                    </div>

                    {message && (
                        <div className={`mt-4 p-4 rounded-xl flex items-center gap-3 text-sm
                            ${status === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                              status === 'done' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                              'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}
                        >
                            {status === 'error' && <AlertCircle size={18} />}
                            {status === 'done' && <CheckCircle size={18} />}
                            {status === 'processing' && <Loader className="animate-spin" size={18} />}
                            <p>{message}</p>
                        </div>
                    )}
                </div>

                {parsedData && (
                     <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl flex flex-col h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-100">Parsed Output</h2>
                            <span className="bg-blue-500/20 text-blue-400 text-xs px-3 py-1 rounded-full font-medium">Auto-Categorized</span>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar border border-gray-800 rounded-xl bg-gray-950 p-4 space-y-3">
                            {parsedData.map((item, idx) => (
                                <div key={idx} className="bg-gray-900 border border-gray-800 p-4 rounded-lg flex justify-between items-center">
                                    <div className="flex flex-col">
                                        <span className="text-gray-200 font-medium text-sm">{item.description}</span>
                                        <span className="text-gray-500 text-xs mt-1">{new Date(item.date).toLocaleDateString()}</span>
                                        <span className="px-2 py-0.5 mt-2 bg-gray-800 text-gray-300 text-[10px] uppercase tracking-wider font-semibold rounded w-fit">
                                            {item.category}
                                        </span>
                                    </div>
                                    <div className={`font-bold ${item.type === 'Income' ? 'text-green-400' : 'text-gray-200'}`}>
                                        {item.type === 'Income' ? '+' : '-'}${parseFloat(item.amount).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6">
                            <button
                                onClick={importTransactions}
                                disabled={status === 'uploading'}
                                className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-800 text-white font-medium py-3 rounded-xl transition-colors cursor-pointer"
                            >
                                Import to Transactions
                            </button>
                        </div>
                     </div>
                )}
            </div>
        </div>
    );
};

export default UploadStatement;
