import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const schema = z.object({
  contributors: z.array(z.object({
      email: z.string().email(),
      amount: z.number().min(0),
  }))
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { contributors } = schema.parse(body);

    // Create contributors
    await prisma.$transaction(
        contributors.map(c => 
            prisma.contributor.create({
                data: {
                    giftId: params.id,
                    email: c.email,
                    amountOwed: c.amount,
                }
            })
        )
    );
    
    // Update gift status
    await prisma.gift.update({
        where: { id: params.id },
        data: { status: 'collecting' }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add contributors' }, { status: 500 });
  }
}
