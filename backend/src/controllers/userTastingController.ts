import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

// Get user's tasting history
export const getMyTastings = async (req: AuthRequest, res: Response) => {
  try {
    const tastings = await prisma.userTastingHistory.findMany({
      where: { userId: req.userId! },
      include: {
        amaro: {
          include: {
            style: true,
            locations: {
              include: {
                location: true,
              },
            },
            manufacturers: {
              include: {
                manufacturer: true,
              },
            },
          },
        },
      },
      orderBy: { tastedAt: 'desc' },
    });

    res.json(tastings);
  } catch (error) {
    console.error('Error fetching tastings:', error);
    res.status(500).json({ error: 'Failed to fetch tastings' });
  }
};

// Add amaro to tasting history
export const addToTastings = async (req: AuthRequest, res: Response) => {
  try {
    const { amaroId, personalNotes, rating } = req.body;

    if (!amaroId) {
      return res.status(400).json({ error: 'amaroId is required' });
    }

    // Verify amaro exists
    const amaro = await prisma.amaro.findUnique({
      where: { id: amaroId },
    });

    if (!amaro) {
      return res.status(404).json({ error: 'Amaro not found' });
    }

    // Check if already tasted
    const existing = await prisma.userTastingHistory.findUnique({
      where: {
        userId_amaroId: {
          userId: req.userId!,
          amaroId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Amaro already in your tasting history' });
    }

    const tasting = await prisma.userTastingHistory.create({
      data: {
        userId: req.userId!,
        amaroId,
        personalNotes,
        rating: rating ? parseInt(rating) : null,
      },
      include: {
        amaro: {
          include: {
            style: true,
            locations: {
              include: {
                location: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json(tasting);
  } catch (error) {
    console.error('Error adding tasting:', error);
    res.status(500).json({ error: 'Failed to add tasting' });
  }
};

// Update tasting notes
export const updateTasting = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { personalNotes, rating } = req.body;

    // Verify ownership
    const existing = await prisma.userTastingHistory.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Tasting not found' });
    }

    if (existing.userId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const tasting = await prisma.userTastingHistory.update({
      where: { id },
      data: {
        personalNotes,
        rating: rating ? parseInt(rating) : null,
      },
      include: {
        amaro: true,
      },
    });

    res.json(tasting);
  } catch (error) {
    console.error('Error updating tasting:', error);
    res.status(500).json({ error: 'Failed to update tasting' });
  }
};

// Remove from tasting history
export const removeTasting = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    // Verify ownership
    const existing = await prisma.userTastingHistory.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Tasting not found' });
    }

    if (existing.userId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.userTastingHistory.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error removing tasting:', error);
    res.status(500).json({ error: 'Failed to remove tasting' });
  }
};

// Check if user has tasted an amaro
export const checkTasted = async (req: AuthRequest, res: Response) => {
  try {
    const amaroId = String(req.params.amaroId);

    const tasting = await prisma.userTastingHistory.findUnique({
      where: {
        userId_amaroId: {
          userId: req.userId!,
          amaroId,
        },
      },
    });

    res.json({ tasted: !!tasting, tasting });
  } catch (error) {
    console.error('Error checking tasting:', error);
    res.status(500).json({ error: 'Failed to check tasting status' });
  }
};
