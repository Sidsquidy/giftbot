import { prisma } from '@/lib/prisma';
import ReadyView from './ReadyView';

export default async function ReadyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gift = await prisma.gift.findUnique({
    where: { id },
  });

  if (!gift) return null;

  return <ReadyView productUrl={gift.productUrl} />;
}
