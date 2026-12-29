import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all amaros with optional filtering and pagination
export const getAllAmaros = async (req: Request, res: Response) => {
  try {
    const {
      page = '1',
      limit = '20',
      search,
      style,
      country,
      manufacturer,
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {};

    // Search by name
    if (search) {
      where.name = {
        contains: search as string,
        mode: 'insensitive',
      };
    }

    // Filter by style
    if (style) {
      where.style = {
        name: {
          equals: style as string,
        },
      };
    }

    // Filter by country
    if (country) {
      where.locations = {
        some: {
          location: {
            country: {
              equals: country as string,
            },
          },
        },
      };
    }

    // Filter by manufacturer
    if (manufacturer) {
      where.manufacturers = {
        some: {
          manufacturer: {
            name: {
              contains: manufacturer as string,
              mode: 'insensitive',
            },
          },
        },
      };
    }

    const [amaros, total] = await Promise.all([
      prisma.amaro.findMany({
        where,
        skip,
        take,
        include: {
          style: true,
          manufacturers: {
            include: {
              manufacturer: true,
            },
          },
          locations: {
            include: {
              location: true,
            },
          },
          flavorProfile: true,
          tastingNotes: {
            include: {
              reviewer: true,
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      }),
      prisma.amaro.count({ where }),
    ]);

    res.json({
      data: amaros,
      pagination: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error('Error fetching amaros:', error);
    res.status(500).json({ error: 'Failed to fetch amaros' });
  }
};

// Get a single amaro by ID
export const getAmaroById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const amaro = await prisma.amaro.findUnique({
      where: { id },
      include: {
        style: {
          include: {
            flavorIntensities: {
              include: {
                flavorDescriptor: true,
              },
            },
          },
        },
        manufacturers: {
          include: {
            manufacturer: true,
          },
        },
        locations: {
          include: {
            location: true,
          },
        },
        flavorProfile: true,
        tastingNotes: {
          include: {
            reviewer: true,
          },
        },
      },
    });

    if (!amaro) {
      return res.status(404).json({ error: 'Amaro not found' });
    }

    res.json(amaro);
  } catch (error) {
    console.error('Error fetching amaro:', error);
    res.status(500).json({ error: 'Failed to fetch amaro' });
  }
};

// Create a new amaro
export const createAmaro = async (req: Request, res: Response) => {
  try {
    const { name, abv, styleId, description, amarolistUrl } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const amaro = await prisma.amaro.create({
      data: {
        name,
        abv: abv ? parseFloat(abv) : undefined,
        styleId,
        description,
        amarolistUrl,
      },
      include: {
        style: true,
        manufacturers: {
          include: {
            manufacturer: true,
          },
        },
        locations: {
          include: {
            location: true,
          },
        },
        flavorProfile: true,
        tastingNotes: {
          include: {
            reviewer: true,
          },
        },
      },
    });

    res.status(201).json(amaro);
  } catch (error: any) {
    console.error('Error creating amaro:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'An amaro with this name already exists' });
    }
    res.status(500).json({ error: 'Failed to create amaro' });
  }
};

// Update an amaro
export const updateAmaro = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { name, abv, styleId, description, amarolistUrl } = req.body;

    const amaro = await prisma.amaro.update({
      where: { id },
      data: {
        name,
        abv: abv !== undefined ? parseFloat(abv) : undefined,
        styleId,
        description,
        amarolistUrl,
      },
      include: {
        style: true,
        manufacturers: {
          include: {
            manufacturer: true,
          },
        },
        locations: {
          include: {
            location: true,
          },
        },
        flavorProfile: true,
        tastingNotes: {
          include: {
            reviewer: true,
          },
        },
      },
    });

    res.json(amaro);
  } catch (error: any) {
    console.error('Error updating amaro:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Amaro not found' });
    }
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'An amaro with this name already exists' });
    }
    res.status(500).json({ error: 'Failed to update amaro' });
  }
};

// Delete an amaro
export const deleteAmaro = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    await prisma.amaro.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    console.error('Error deleting amaro:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Amaro not found' });
    }
    res.status(500).json({ error: 'Failed to delete amaro' });
  }
};

// Add/update flavor profile for an amaro
export const upsertFlavorProfile = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const flavorData = req.body;

    // Verify amaro exists
    const amaro = await prisma.amaro.findUnique({ where: { id } });
    if (!amaro) {
      return res.status(404).json({ error: 'Amaro not found' });
    }

    const flavorProfile = await prisma.flavorProfile.upsert({
      where: { amaroId: id },
      update: flavorData,
      create: {
        amaroId: id,
        ...flavorData,
      },
    });

    res.json(flavorProfile);
  } catch (error) {
    console.error('Error upserting flavor profile:', error);
    res.status(500).json({ error: 'Failed to upsert flavor profile' });
  }
};

// Add a tasting note for an amaro
export const addTastingNote = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { color, nose, taste, aftertaste, opinion, reviewerId } = req.body;

    // Verify amaro exists
    const amaro = await prisma.amaro.findUnique({ where: { id } });
    if (!amaro) {
      return res.status(404).json({ error: 'Amaro not found' });
    }

    const tastingNote = await prisma.tastingNote.create({
      data: {
        amaroId: id,
        color,
        nose,
        taste,
        aftertaste,
        opinion,
        reviewerId,
      },
      include: {
        reviewer: true,
      },
    });

    res.status(201).json(tastingNote);
  } catch (error) {
    console.error('Error adding tasting note:', error);
    res.status(500).json({ error: 'Failed to add tasting note' });
  }
};
