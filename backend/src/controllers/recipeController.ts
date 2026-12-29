import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ADMIN_KEY } from '../bootstrap';

const prisma = new PrismaClient();

const withAmaros = { amaros: { include: { amaro: { select: { id: true, name: true, imageUrl: true } } } } };

const shape = (r: any) => ({ ...r, amaros: r.amaros.map((a: any) => a.amaro) });

export const clean = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '';

// Approved recipes, newest first; ?amaroId= narrows to one bottle.
export const listRecipes = async (req: Request, res: Response) => {
  try {
    const amaroId = typeof req.query.amaroId === 'string' ? req.query.amaroId : undefined;
    const recipes = await prisma.recipe.findMany({
      where: { status: 'approved', ...(amaroId ? { amaros: { some: { amaroId } } } : {}) },
      include: withAmaros,
      orderBy: { createdAt: 'desc' },
    });
    res.json(recipes.map(shape));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not load recipes' });
  }
};

// A small in-memory limit per address. It resets when the server restarts, which is enough to slow a flood.
const LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;
const seen = new Map<string, number[]>();
export const limited = (ip: string) => {
  const now = Date.now();
  const hits = (seen.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= LIMIT) return true;
  hits.push(now);
  seen.set(ip, hits);
  return false;
};

export const submitRecipe = async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    // Hidden field that people never see; anything that fills it is a bot. Answer as if it worked.
    if (b.website) return res.status(201).json({ status: 'pending' });

    const title = clean(b.title, 120);
    const ingredients = clean(b.ingredients, 1500);
    const method = clean(b.method, 3000);
    const amaroIds: string[] = Array.isArray(b.amaroIds) ? [...new Set(b.amaroIds.filter((x: unknown) => typeof x === 'string'))].slice(0, 6) as string[] : [];
    const sourceUrl = clean(b.sourceUrl, 300);

    const problems: string[] = [];
    if (title.length < 2) problems.push('Give the recipe a name.');
    if (ingredients.split('\n').filter(Boolean).length < 2) problems.push('List at least two ingredients, one per line.');
    if (method.length < 10) problems.push('Describe how to make it.');
    if (!amaroIds.length) problems.push('Choose at least one bottle from the catalog.');
    if (sourceUrl && !/^https?:\/\/\S+$/i.test(sourceUrl)) problems.push('The source link must start with http:// or https://.');
    if (problems.length) return res.status(400).json({ error: problems.join(' ') });

    const found = await prisma.amaro.findMany({ where: { id: { in: amaroIds } }, select: { id: true } });
    if (found.length !== amaroIds.length) return res.status(400).json({ error: 'One of the chosen bottles is not in the catalog.' });

    if (limited(req.ip || 'unknown')) return res.status(429).json({ error: 'Too many submissions from this address. Try again in an hour.' });

    await prisma.recipe.create({
      data: {
        title,
        ingredients,
        method,
        glass: clean(b.glass, 60) || null,
        garnish: clean(b.garnish, 120) || null,
        submittedBy: clean(b.submittedBy, 60) || null,
        sourceUrl: sourceUrl || null,
        amaros: { create: found.map((a) => ({ amaroId: a.id })) },
      },
    });
    res.status(201).json({ status: 'pending' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not save the recipe' });
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!ADMIN_KEY) return res.status(503).json({ error: 'Review is not set up: no ADMIN_KEY on the server.' });
  const given = Buffer.from(String(req.headers['x-admin-key'] || ''));
  const want = Buffer.from(ADMIN_KEY);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return res.status(401).json({ error: 'Wrong key.' });
  next();
};

export const listPending = async (_req: Request, res: Response) => {
  const recipes = await prisma.recipe.findMany({ where: { status: 'pending' }, include: withAmaros, orderBy: { createdAt: 'asc' } });
  res.json(recipes.map(shape));
};

export const reviewRecipe = async (req: Request, res: Response) => {
  const status = req.body?.decision === 'approve' ? 'approved' : req.body?.decision === 'reject' ? 'rejected' : null;
  if (!status) return res.status(400).json({ error: 'decision must be approve or reject' });
  try {
    const recipe = await prisma.recipe.update({ where: { id: String(req.params.id) }, data: { status, reviewedAt: new Date() } });
    res.json({ id: recipe.id, status: recipe.status });
  } catch {
    res.status(404).json({ error: 'Recipe not found' });
  }
};
