'use client';

import { useState } from 'react';
import { Users, CreditCard, Sparkles, Copy, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function GiftDashboard({ gift }: { gift: any }) {
  const [contributors, setContributors] = useState<{email: string, amount: number}[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [note, setNote] = useState('');
  const [generatingNote, setGeneratingNote] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const totalAmount = gift.totalPrice + gift.platformFee;

  const handleAddContributor = () => {
    if (newEmail && !contributors.find(c => c.email === newEmail)) {
      setContributors([...contributors, { email: newEmail, amount: 0 }]);
      setNewEmail('');
    }
  };

  const handleStartCollection = async () => {
    setLoading(true);
    const count = contributors.length + 1; // +1 for creator
    const amountPerPerson = totalAmount / count;
    
    const payload = [
        ...contributors.map(c => ({ email: c.email, amount: amountPerPerson })),
        { email: gift.creator.email, amount: amountPerPerson }
    ];

    await fetch(`/api/gift/${gift.id}/join`, {
        method: 'POST',
        body: JSON.stringify({ contributors: payload })
    });
    
    router.refresh();
    setLoading(false);
  };

  const generateNote = async () => {
    setGeneratingNote(true);
    const res = await fetch('/api/ai/generate-note', {
        method: 'POST',
        body: JSON.stringify({ recipient: 'Friend', occasion: 'Group Gift' })
    });
    const data = await res.json();
    setNote(data.note);
    setGeneratingNote(false);
  };
  
  const handleConnectStripe = async () => {
      setLoading(true);
      const res = await fetch('/api/stripe/connect', {
          method: 'POST',
          body: JSON.stringify({ userId: gift.creatorId })
      });
      const data = await res.json();
      window.location.href = data.url;
  };

  const handlePay = async (contributorId: string) => {
      const res = await fetch('/api/stripe/checkout', {
          method: 'POST',
          body: JSON.stringify({ contributorId })
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert('Payment setup failed. Creator might need to connect Stripe.');
  };

  if (gift.status === 'draft') {
    return (
      <div className="space-y-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5" /> Split the Cost
          </h2>
          
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Friend's email"
              className="flex-1 px-4 py-2 border rounded-xl"
              value={newEmail}
              onChange={e => setNewEmail(e.target.value)}
            />
            <button 
              onClick={handleAddContributor}
              className="bg-gray-900 text-white px-4 py-2 rounded-xl"
            >
              Add
            </button>
          </div>

          <div className="space-y-2">
            {contributors.map(c => (
              <div key={c.email} className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span>{c.email}</span>
                <span className="text-gray-500">Pending</span>
              </div>
            ))}
            <div className="flex justify-between p-3 bg-purple-50 rounded-lg font-medium">
              <span>You ({gift.creator.email})</span>
              <span>Included</span>
            </div>
          </div>

          <div className="pt-4 border-t">
            <div className="flex justify-between text-lg font-bold">
              <span>Total per person</span>
              <span>${(totalAmount / (contributors.length + 1)).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Creator Onboarding Check */}
        {!gift.creator.stripeConnectAccountId ? (
             <div className="bg-yellow-50 p-6 rounded-2xl border border-yellow-200">
                 <h3 className="font-bold text-yellow-800 mb-2">Required: Connect Payments</h3>
                 <p className="text-yellow-700 text-sm mb-4">To receive funds, you must connect a Stripe account.</p>
                 <button 
                    onClick={handleConnectStripe}
                    disabled={loading}
                    className="w-full bg-yellow-400 text-yellow-900 font-bold py-3 rounded-xl"
                 >
                     Connect Stripe
                 </button>
             </div>
        ) : (
            <button
                onClick={handleStartCollection}
                disabled={loading || contributors.length === 0}
                className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 shadow-lg"
            >
                {loading ? 'Setting up...' : 'Send Payment Links'}
            </button>
        )}
      </div>
    );
  }

  // Collection Mode
  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <h2 className="text-xl font-bold mb-4">Payment Status</h2>
        <div className="space-y-3">
          {gift.contributors.map((c: any) => (
            <div key={c.id} className="flex items-center justify-between p-3 border rounded-xl">
              <div>
                <div className="font-medium">{c.email}</div>
                <div className="text-sm text-gray-500">${c.amountOwed.toFixed(2)}</div>
              </div>
              {c.paid ? (
                <span className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-medium">
                  <Check className="w-4 h-4 mr-1" /> Paid
                </span>
              ) : (
                <button
                    onClick={() => handlePay(c.id)}
                    className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                    Pay Now
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" /> AI Gift Note
        </h2>
        
        {note ? (
            <textarea 
                className="w-full p-3 border rounded-xl h-24"
                value={note}
                onChange={e => setNote(e.target.value)}
            />
        ) : (
            <div className="text-center py-6 text-gray-500">
                Generate a magical note for the recipient.
            </div>
        )}
        
        <button
            onClick={generateNote}
            disabled={generatingNote}
            className="w-full border-2 border-purple-600 text-purple-600 py-2 rounded-xl font-bold hover:bg-purple-50"
        >
            {generatingNote ? 'Writing...' : note ? 'Regenerate Note' : 'Generate Note'}
        </button>
      </div>
    </div>
  );
}
