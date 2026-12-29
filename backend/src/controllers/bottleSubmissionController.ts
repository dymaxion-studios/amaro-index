import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { clean, limited } from './recipeController';

const prisma = new PrismaClient();

const sameName = (name: string) => ({ equals: name, mode: 'insensitive' as const });

export const submitBottle = async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    // Hidden field that people never see; anything that fills it is a bot. Answer as if it worked.
    if (b.website) return res.status(201).json({ status: 'pending' });

    const name = clean(b.name, 120);
    const producer = clean(b.producer, 120);
    const country = clean(b.country, 60);
    const style = clean(b.style, 60);
    const sourceUrl = clean(b.sourceUrl, 300);
    const abvText = clean(String(b.abv ?? ''), 10).replace(',', '.').replace('%', '');
    const abv = abvText ? Number(abvText) : null;

    const problems: string[] = [];
    if (name.length < 2) problems.push('Give the name of the bottle.');
    if (producer.length < 2) problems.push('Give the producer.');
    if (country.length < 2) problems.push('Give the country it is made in.');
    if (abv !== null && !(abv > 0 && abv <= 80)) problems.push('Strength must be a percentage between 0 and 80.');
    if (!/^https?:\/\/\S+$/i.test(sourceUrl)) problems.push('Add a link where the bottle can be checked, starting with http:// or https://.');
    if (problems.length) return res.status(400).json({ error: problems.join(' ') });

    if (await prisma.amaro.findFirst({ where: { name: sameName(name) }, select: { id: true } })) {
      return res.status(409).json({ error: 'A bottle with this name is already in the catalog.' });
    }
    if (style && !(await prisma.styleCategory.findFirst({ where: { name: sameName(style) } }))) {
      return res.status(400).json({ error: 'Choose a style from the list, or leave it empty.' });
    }
    if (limited(req.ip || 'unknown')) return res.status(429).json({ error: 'Too many submissions from this address. Try again in an hour.' });

    await prisma.bottleSubmission.create({
      data: {
        name,
        producer,
        country,
        region: clean(b.region, 60) || null,
        city: clean(b.city, 60) || null,
        style: style || null,
        abv,
        description: clean(b.description, 1200) || null,
        sourceUrl,
        submittedBy: clean(b.submittedBy, 60) || null,
      },
    });
    res.status(201).json({ status: 'pending' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not save the bottle' });
  }
};

export const listPendingBottles = async (_req: Request, res: Response) => {
  res.json(await prisma.bottleSubmission.findMany({ where: { status: 'pending' }, orderBy: { createdAt: 'asc' } }));
};

// Approving creates the bottle, reusing the producer, place and style already in the catalog where they match.
export const reviewBottle = async (req: Request, res: Response) => {
  const decision = req.body?.decision;
  if (decision !== 'approve' && decision !== 'reject') return res.status(400).json({ error: 'decision must be approve or reject' });
  try {
    const sub = await prisma.bottleSubmission.findUnique({ where: { id: String(req.params.id) } });
    if (!sub || sub.status !== 'pending') return res.status(404).json({ error: 'No pending submission with this id' });

    if (decision === 'reject') {
      await prisma.bottleSubmission.update({ where: { id: sub.id }, data: { status: 'rejected', reviewedAt: new Date() } });
      return res.json({ id: sub.id, status: 'rejected' });
    }

    if (await prisma.amaro.findFirst({ where: { name: sameName(sub.name) }, select: { id: true } })) {
      return res.status(409).json({ error: 'A bottle with this name is already in the catalog. Reject this one.' });
    }

    const amaroId = await prisma.$transaction(async (tx) => {
      // Use the catalog's own spelling of the country and region when it already has them.
      const country = (await tx.location.findFirst({ where: { country: sameName(sub.country) } }))?.country || sub.country;
      const region = sub.region
        ? (await tx.location.findFirst({ where: { country: sameName(country), region: sameName(sub.region) } }))?.region || sub.region
        : null;
      const style = sub.style ? await tx.styleCategory.findFirst({ where: { name: sameName(sub.style) } }) : null;
      const maker =
        (await tx.manufacturer.findFirst({ where: { name: sameName(sub.producer) } })) ||
        (await tx.manufacturer.create({ data: { name: sub.producer } }));
      const place =
        (await tx.location.findFirst({
          where: {
            country,
            region,
            city: sub.city ? sameName(sub.city) : null,
          },
        })) || (await tx.location.create({ data: { country, region, city: sub.city } }));
      const amaro = await tx.amaro.create({
        data: {
          name: sub.name,
          abv: sub.abv,
          description: sub.description,
          styleId: style?.id,
          manufacturers: { create: { manufacturerId: maker.id } },
          locations: { create: { locationId: place.id } },
        },
      });
      await tx.bottleSubmission.update({ where: { id: sub.id }, data: { status: 'approved', reviewedAt: new Date(), amaroId: amaro.id } });
      return amaro.id;
    });
    res.json({ id: sub.id, status: 'approved', amaroId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not save the decision' });
  }
};
