import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// A few standard drinks so the section does not start empty. Safe to run again.
const prisma = new PrismaClient();

const RECIPES = [
  { title: 'Negroni', bottles: ['Campari'], glass: 'Rocks', garnish: 'Orange peel', ingredients: '30 ml gin\n30 ml Campari\n30 ml sweet vermouth', method: 'Stir with ice until cold. Strain over a large ice cube.' },
  { title: 'Americano', bottles: ['Campari'], glass: 'Highball', garnish: 'Orange slice', ingredients: '45 ml Campari\n45 ml sweet vermouth\nSoda water', method: 'Build over ice in the glass and top with soda. Stir once.' },
  { title: 'Aperol Spritz', bottles: ['Aperol'], glass: 'Wine glass', garnish: 'Orange slice', ingredients: '90 ml prosecco\n60 ml Aperol\n30 ml soda water', method: 'Fill the glass with ice. Add prosecco, then Aperol, then soda. Stir gently.' },
  { title: 'Paper Plane', bottles: ['Amaro Nonino Quintessentia', 'Aperol'], glass: 'Coupe', garnish: null, ingredients: '22 ml bourbon\n22 ml Amaro Nonino\n22 ml Aperol\n22 ml lemon juice', method: 'Shake with ice and strain into a chilled glass.' },
  { title: 'Black Manhattan', bottles: ['Averna Amaro'], glass: 'Coupe', garnish: 'Cherry', ingredients: '60 ml rye whiskey\n30 ml Averna\n1 dash Angostura bitters\n1 dash orange bitters', method: 'Stir with ice until cold. Strain into a chilled glass.' },
  { title: 'Hanky Panky', bottles: ['Fernet Branca'], glass: 'Coupe', garnish: 'Orange peel', ingredients: '45 ml gin\n45 ml sweet vermouth\n2 dashes Fernet-Branca', method: 'Stir with ice and strain into a chilled glass.' },
  { title: 'Toronto', bottles: ['Fernet Branca'], glass: 'Coupe', garnish: 'Orange peel', ingredients: '60 ml rye whiskey\n7 ml Fernet-Branca\n7 ml simple syrup\n2 dashes Angostura bitters', method: 'Stir with ice and strain into a chilled glass.' },
  { title: 'Garibaldi', bottles: ['Campari'], glass: 'Highball', garnish: 'Orange wedge', ingredients: '45 ml Campari\n120 ml fresh orange juice', method: 'Pour Campari over ice and top with freshly squeezed, frothy orange juice.' },
  { title: 'Cynar Julep', bottles: ['Cynar'], glass: 'Highball', garnish: 'Mint sprig', ingredients: '60 ml Cynar\n15 ml lemon juice\n15 ml simple syrup\n8 mint leaves\nSoda water', method: 'Press the mint lightly with the syrup in the glass. Add Cynar, lemon and crushed ice, stir, and top with soda.' },
  { title: 'Montenegro and tonic', bottles: ['Amaro Montenegro'], glass: 'Highball', garnish: 'Orange slice', ingredients: '45 ml Amaro Montenegro\n120 ml tonic water', method: 'Build over ice and stir once.' },
];

async function main() {
  for (const r of RECIPES) {
    if (await prisma.recipe.findFirst({ where: { title: r.title, submittedBy: 'Amaro Index' } })) continue;
    const amaros = await prisma.amaro.findMany({ where: { name: { in: r.bottles } }, select: { id: true } });
    if (amaros.length !== r.bottles.length) { console.warn(`skipped ${r.title}: bottle not in catalog`); continue; }
    await prisma.recipe.create({
      data: { title: r.title, ingredients: r.ingredients, method: r.method, glass: r.glass, garnish: r.garnish, submittedBy: 'Amaro Index', status: 'approved', reviewedAt: new Date(), amaros: { create: amaros.map((a) => ({ amaroId: a.id })) } },
    });
  }
  console.log(await prisma.recipe.count(), 'recipes');
}

main().finally(() => prisma.$disconnect());
