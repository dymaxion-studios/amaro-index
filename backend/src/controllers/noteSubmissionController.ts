import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { clean, limited } from './recipeController';

const prisma = new PrismaClient();

const PARTS = ['color', 'nose', 'taste', 'aftertaste', 'opinion'] as const;

export const submitNote = async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    // Hidden field that people never see; anything that fills it is a bot. Answer as if it worked.
    if (b.website) return res.status(201).json({ status: 'pending' });

    const note = Object.fromEntries(PARTS.map((k) => [k, clean(b[k], k === 'color' ? 200 : 1200) || null])) as Record<(typeof PARTS)[number], string | null>;
    const written = PARTS.map((k) => note[k] || '').join('').length;
    if (written < 20) return res.status(400).json({ error: 'Write a little more: at least a sentence across the fields.' });

    const amaro = typeof b.amaroId === 'string' ? await prisma.amaro.findUnique({ where: { id: b.amaroId }, select: { id: true } }) : null;
    if (!amaro) return res.status(400).json({ error: 'That bottle is not in the catalog.' });

    if (limited(req.ip || 'unknown')) return res.status(429).json({ error: 'Too many submissions from this address. Try again in an hour.' });

    await prisma.tastingNoteSubmission.create({ data: { amaroId: amaro.id, ...note, submittedBy: clean(b.submittedBy, 60) || null } });
    res.status(201).json({ status: 'pending' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not save the note' });
  }
};

export const listPendingNotes = async (_req: Request, res: Response) => {
  res.json(
    await prisma.tastingNoteSubmission.findMany({
      where: { status: 'pending' },
      include: { amaro: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    })
  );
};

// Approving copies the note onto the bottle, credited to the name given, if any.
export const reviewNote = async (req: Request, res: Response) => {
  const decision = req.body?.decision;
  if (decision !== 'approve' && decision !== 'reject') return res.status(400).json({ error: 'decision must be approve or reject' });
  try {
    const sub = await prisma.tastingNoteSubmission.findUnique({ where: { id: String(req.params.id) } });
    if (!sub || sub.status !== 'pending') return res.status(404).json({ error: 'No pending submission with this id' });

    if (decision === 'approve') {
      await prisma.$transaction(async (tx) => {
        const reviewer = sub.submittedBy
          ? await tx.reviewer.upsert({ where: { name: sub.submittedBy }, update: {}, create: { name: sub.submittedBy, source: 'Site submission' } })
          : null;
        await tx.tastingNote.create({
          data: { amaroId: sub.amaroId, reviewerId: reviewer?.id, color: sub.color, nose: sub.nose, taste: sub.taste, aftertaste: sub.aftertaste, opinion: sub.opinion },
        });
        await tx.tastingNoteSubmission.update({ where: { id: sub.id }, data: { status: 'approved', reviewedAt: new Date() } });
      });
      return res.json({ id: sub.id, status: 'approved' });
    }
    await prisma.tastingNoteSubmission.update({ where: { id: sub.id }, data: { status: 'rejected', reviewedAt: new Date() } });
    res.json({ id: sub.id, status: 'rejected' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not save the decision' });
  }
};
