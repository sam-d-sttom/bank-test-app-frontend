import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, ChevronLeft, ChevronRight, Wallet } from 'lucide-react';
import Filters from "../components/Filters";
import NewTransactionForm from '../components/NewTransactionForm';
import TransactionsTable from '../components/TransactionsTable';
import { api } from '../api/api';



export default function Dashboard() {
    const [wallet, setWallet] = useState({});
    const [rows, setRows] = useState([]);
    const [meta, setMeta] = useState({});
    const [summary, setSummary] = useState({ total_in: 0, total_out: 0 });
    const [filters, setFilters] = useState({ page: 1, per_page: 10 });

    async function fetchList() {
        const params = { ...filters };
        try {
            const res = await api.get('/transactions', { params });
            console.log(res)
            setRows(res.data.data);
            setMeta(res.data.meta);
            setSummary(res.data.summary);
        } catch (error) {

        }
    }

    async function fetchWallet() {

        try {
            const res = await api.get('/wallets/1');

            setWallet(res.data)
            console.log(res.data);
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        fetchWallet();
    }, []);

    useEffect(() => {
        fetchList();
    }, [filters.page, filters.per_page, filters.q, filters.type, filters.from, filters.to]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-gray-900">Transaction Dashboard</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className='bg-white rounded-lg shadow p-6'>
                        <div className='flex items-center justify-between'>
                        <div>
                            <p className="text-sm font-medium">Wallet Balance</p>
                            <p className="text-3xl font-bold mt-2">₦{wallet.balance}</p>
                        </div>
                        <div className=" p-3">
                            <Wallet className="w-8 h-8 text-green-500" />
                        </div>
                        </div>
                    </div>
                    <div className='bg-white rounded-lg shadow p-6'>
                        <div className='flex items-center justify-between'>
                        <div>
                            <p className="text-sm font-medium">Total Income</p>
                            <p className="text-3xl font-bold mt-2">₦{summary.total_in}</p>
                        </div>
                        <div className=" p-3">
                            <TrendingUp className="w-8 h-8 text-green-500" />
                        </div>
                        </div>
                    </div>
                    
                    <div className='bg-white rounded-lg shadow p-6'>
                        <div className='flex items-center justify-between'>
                        <div>
                            <p className="text-sm font-medium">Total Expenses</p>
                            <p className="text-3xl font-bold mt-2">₦{summary.total_out}</p>
                        </div>
                        <div className=" p-3">
                            <TrendingDown className="w-8 h-8 text-red-500" />
                        </div>
                        </div>
                    </div>
                </div>

                <NewTransactionForm fetchList={fetchList} />

                <Filters filters={filters} setFilters={setFilters} />

                <TransactionsTable rows={rows} />

                <div className="flex items-center justify-center gap-4 bg-white rounded-lg shadow p-4">
                    <button
                        onClick={() => setFilters(filter => ({ ...filter, page: Math.max(1, (filter.page || 1) - 1) }))}
                        disabled={(meta.page || 1) === 1}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                    </button>

                    <span className="text-sm font-medium text-gray-700">
                        Page {meta.page || 1}
                    </span>

                    <button
                        onClick={() => setFilters(filter => ({ ...filter, page: (filter.page || 1) + 1 }))}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        Next
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}