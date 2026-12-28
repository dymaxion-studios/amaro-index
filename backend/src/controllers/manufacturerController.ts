import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllManufacturers = async (req: Request, res: Response) => {
  try {
    const manufacturers = await prisma.manufacturer.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(manufacturers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch manufacturers' });
  }
};

export const getManufacturerById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const manufacturer = await prisma.manufacturer.findUnique({
      where: { id },
      include: {
        amaros: {
          include: {
            amaro: true,
          },
        },
      },
    });

    if (!manufacturer) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    res.json(manufacturer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch manufacturer' });
  }
};

export const createManufacturer = async (req: Request, res: Response) => {
  try {
    const { name, website } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const manufacturer = await prisma.manufacturer.create({
      data: { name, website },
    });
    res.status(201).json(manufacturer);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Manufacturer already exists' });
    }
    res.status(500).json({ error: 'Failed to create manufacturer' });
  }
};

export const updateManufacturer = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { name, website } = req.body;

    const manufacturer = await prisma.manufacturer.update({
      where: { id },
      data: { name, website },
    });
    res.json(manufacturer);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }
    res.status(500).json({ error: 'Failed to update manufacturer' });
  }
};

export const deleteManufacturer = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    await prisma.manufacturer.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }
    res.status(500).json({ error: 'Failed to delete manufacturer' });
  }
};
