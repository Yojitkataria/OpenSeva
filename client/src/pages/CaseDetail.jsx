import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API || 'http://localhost:5000/api';

export default function CaseDetail({ caseId }) {
  const [caseData, setCaseData] = useState(null);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get(`${API}/cases`);
        const c = res.data.cases.find((x) => x.case_id === caseId);
        setCaseData(c);
      } catch (err) {
        console.error('Failed to load case', err);
        setStatus('Failed to load case');
      }
    }
    load();
  }, [caseId]);

  const donate = async () => {
    if (!amount || Number(amount) < 1) {
      setStatus('Enter valid amount');
      return;
    }
    setStatus('Processing...');
    try {
      await axios.post(`${API}/cases/${caseId}/donate`, {
        donorName: 'Anonymous',
        amount: Number(amount),
        anonymous: true,
        want80G: false,
        meta: { message },
      });
      setStatus('Donation successful!');
    } catch (err) {
      console.error(err);
      setStatus('Donation failed');
    }
  };

  if (!caseData) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4 max-w-md mx-auto bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-2">{caseData.title}</h2>
      <p className="text-sm text-slate-600 mb-2">
        Requested: ₹{caseData.requested} • Verified by: {caseData.verified_by}
      </p>
      <p className="text-sm text-slate-600 mb-4">
        Impact: {caseData.impact} • Status: {caseData.status}
      </p>

      <label className="block text-xs font-semibold">Attach Message (optional)</label>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full p-2 border rounded mb-3"
      />

      <div className="flex gap-2 items-center mb-3">
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Donate ₹__"
          className="p-2 border rounded w-full"
        />
        <button onClick={donate} className="bg-blue-600 text-white px-4 py-2 rounded">
          Donate Now →
        </button>
      </div>

      {status && <div className="text-sm mt-2">{status}</div>}
    </div>
  );
}
