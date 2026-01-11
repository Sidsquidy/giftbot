import Link from 'next/link';
import { Gift } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="bg-white p-4 rounded-full shadow-lg">
            <Gift className="w-12 h-12 text-purple-600" />
          </div>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
          GiftBot
        </h1>
        
        <p className="text-xl text-gray-600">
          Split the cost of any Amazon gift with friends in seconds.
        </p>
        
        <div className="space-y-4 pt-8">
          <Link 
            href="/create"
            className="block w-full bg-purple-600 text-white font-semibold py-4 rounded-xl hover:bg-purple-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Start a Group Gift
          </Link>
          
          <div className="text-sm text-gray-500">
            No chasing friends • One link • Done in 30s
          </div>
        </div>
      </div>
    </main>
  );
}
