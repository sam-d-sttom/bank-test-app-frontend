import { useEffect, useState } from "react";
import { api } from "../api/api";
import { toast } from "react-toastify";

export default function NewTransactionForm({ fetchList = () => {} }) {
    const [type, setType] = useState('credit');
    const [amount, setAmount] = useState('');
    const [reference, setReference] = useState('');
    const [loading, setLoading] = useState(false);
    const [idempotencyKey, setIdempotencyKey] = useState(crypto.randomUUID());
    const walletId = 1;

    function autofillRef() {
        setReference(`TX-${new Date().toISOString().slice(0, 10)}-${Math.floor(Math.random() * 10000)}`);
    }

    useEffect(()=>{
        setIdempotencyKey(crypto.randomUUID());
    }, [type, amount, reference]);

    async function submit(e) {
        e.preventDefault();
        setLoading(true);
        const idempotency_key = idempotencyKey;

        // input validation.
        if(Number(amount) <= 0 ){
            toast.error("Amount must be greater than 0");
            setLoading(false);
            return;
        }
        
        if(reference.trim() === ""){
            toast.error("Reference must be provided.");
            setLoading(false);
            return;
        }

        const payload = { wallet_id: walletId, type, amount: Number(amount), reference: reference.trim(), idempotency_key };

        try {
            const res = await api.post('/transactions', payload);
            fetchList();
            // setAmount('');
            // setReference('');
            if(res.status === 200){
                toast.success("We've detected a duplicate request. Here's the previous response: " + res.data?.message);
            }
            
            if(res.status === 201){
                toast.success("Transaction created successfully!");
            }
        } catch (err) {
            toast.success(err?.response?.data?.message || 'Error creating transaction');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">New Transaction</h3>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Type
                        </label>
                        <select
                            value={type}
                            onChange={e => setType(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="credit">Credit</option>
                            <option value="debit">Debit</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Amount
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Reference
                        </label>
                        <div className="flex gap-2">
                            <input
                                placeholder="TX-2025-10-001"
                                value={reference}
                                onChange={e => setReference(e.target.value)}
                                required
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button
                                type="button"
                                onClick={autofillRef}
                                className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                            >
                                Auto
                            </button>
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Creating...' : 'Create Transaction'}
                </button>
            </form>
        </div>
    );
}
