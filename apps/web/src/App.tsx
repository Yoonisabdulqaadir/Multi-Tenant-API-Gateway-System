import { Routes, Route } from 'react-router-dom';

function App() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 transition-colors duration-300">
            <Routes>
                <Route path="/" element={
                    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                        <h1 className="text-4xl font-bold mb-4 text-primary-600">GateHub</h1>
                        <p className="text-xl mb-8 text-slate-600 dark:text-slate-400">Multi-Tenant API Gateway Platform</p>

                        <div className="p-8 bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-md w-full border border-slate-200 dark:border-slate-700">
                            <div className="flex justify-center mb-6">
                                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-server"><rect width="20" height="8" x="2" y="2" rx="2" ry="2" /><rect width="20" height="8" x="2" y="14" rx="2" ry="2" /><line x1="6" x2="6.01" y1="6" y2="6" /><line x1="6" x2="6.01" y1="18" y2="18" /></svg>
                                </div>
                            </div>

                            <h2 className="text-2xl font-bold mb-2">Frontend Initialized</h2>
                            <p className="text-slate-500 dark:text-slate-400 mb-6">The React frontend is successfully configured and running.</p>

                            <div className="space-y-3">
                                <button className="w-full py-2.5 px-4 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-900">
                                    Go to Dashboard
                                </button>
                                <div className="grid grid-cols-2 gap-3">
                                    <button className="py-2.5 px-4 border border-slate-200 dark:border-slate-700 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors text-slate-700 dark:text-slate-300">
                                        Login
                                    </button>
                                    <button className="py-2.5 px-4 border border-slate-200 dark:border-slate-700 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors text-slate-700 dark:text-slate-300">
                                        Register
                                    </button>
                                </div>
                            </div>
                        </div>

                        <p className="mt-8 text-sm text-slate-400 dark:text-slate-500">
                            Backend API expected at <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-600 dark:text-slate-400">http://localhost:5000</code>
                        </p>
                    </div>
                } />
            </Routes>
        </div>
    );
}

export default App;
