import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default async function SuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4 text-center">
        <CheckCircle className="w-20 h-20 text-green-500 mb-6" />
        <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
        <p className="text-gray-600 mb-8">Thanks for contributing.</p>
        <Link 
            href={`/gift/${id}`}
            className="text-purple-600 font-bold hover:underline"
        >
            Back to Gift
        </Link>
    </main>
  );
}
