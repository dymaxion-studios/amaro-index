import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllReviewers = async (req: Request, res: Response) => {
  try {
    const reviewers = await prisma.reviewer.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(reviewers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviewers' });
  }
};

export const getReviewerById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const reviewer = await prisma.reviewer.findUnique({
      where: { id },
      include: {
        tastingNotes: {
          include: {
            amaro: true,
          },
        },
      },
    });

    if (!reviewer) {
      return res.status(404).json({ error: 'Reviewer not found' });
    }

    res.json(reviewer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviewer' });
  }
};
