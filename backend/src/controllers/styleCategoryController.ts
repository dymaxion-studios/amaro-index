import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllStyleCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.styleCategory.findMany({
      include: {
        flavorIntensities: {
          include: {
            flavorDescriptor: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch style categories' });
  }
};

export const getStyleCategoryById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const category = await prisma.styleCategory.findUnique({
      where: { id },
      include: {
        flavorIntensities: {
          include: {
            flavorDescriptor: true,
          },
        },
        amaros: true,
      },
    });

    if (!category) {
      return res.status(404).json({ error: 'Style category not found' });
    }

    res.json(category);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch style category' });
  }
};
