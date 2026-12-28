import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllLocations = async (req: Request, res: Response) => {
  try {
    const locations = await prisma.location.findMany({
      orderBy: [{ country: 'asc' }, { city: 'asc' }],
    });
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
};

export const getLocationById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const location = await prisma.location.findUnique({
      where: { id },
      include: {
        amaros: {
          include: {
            amaro: true,
          },
        },
      },
    });

    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json(location);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch location' });
  }
};

export const createLocation = async (req: Request, res: Response) => {
  try {
    const { city, region, country } = req.body;
    if (!country) {
      return res.status(400).json({ error: 'Country is required' });
    }

    const location = await prisma.location.create({
      data: { city, region, country },
    });
    res.status(201).json(location);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Location already exists' });
    }
    res.status(500).json({ error: 'Failed to create location' });
  }
};

export const updateLocation = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { city, region, country } = req.body;

    const location = await prisma.location.update({
      where: { id },
      data: { city, region, country },
    });
    res.json(location);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.status(500).json({ error: 'Failed to update location' });
  }
};

export const deleteLocation = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    await prisma.location.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.status(500).json({ error: 'Failed to delete location' });
  }
};
