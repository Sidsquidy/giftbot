import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    let accountId = user.stripeConnectAccountId;

    if (!accountId) {
      const account = await stripe.accounts.create({
        type: 'standard',
        email: user.email,
      });
      accountId = account.id;
      await prisma.user.update({
        where: { id: userId },
        data: { stripeConnectAccountId: accountId },
      });
    }

    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${process.env.NEXT_PUBLIC_BASE_URL}/gift/create`,
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/gift/create?connected=true`,
      type: 'account_onboarding',
    });

    return NextResponse.json({ url: accountLink.url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Stripe Connect failed' }, { status: 500 });
  }
}
