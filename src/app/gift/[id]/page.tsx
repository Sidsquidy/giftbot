import { prisma } from '@/lib/prisma';
import GiftDashboard from './GiftDashboard';
import { notFound, redirect } from 'next/navigation';

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gift = await prisma.gift.findUnique({
    where: { id },
    include: {
      creator: true,
      contributors: true
    }
  });

  if (!gift) notFound();

  if (gift.status === 'ready') {
      redirect(`/gift/${gift.id}/ready`);
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 pb-24">
      <div className="max-w-md mx-auto space-y-6 pt-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm flex gap-4">
          <img 
            src={gift.productImage || '/placeholder.png'} 
            alt={gift.productTitle}
            className="w-20 h-20 object-cover rounded-lg"
          />
          <div>
            <h1 className="font-bold line-clamp-2">{gift.productTitle}</h1>
            <div className="text-purple-600 font-bold mt-1">
                ${gift.totalPrice.toFixed(2)}
            </div>
          </div>
        </div>

        <GiftDashboard gift={gift} />
      </div>
    </main>
  );
}
