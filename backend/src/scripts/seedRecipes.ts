import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// A few standard drinks so the section does not start empty. Safe to run again.
const prisma = new PrismaClient();

const RECIPES = [
  { title: 'Negroni', bottles: ['Campari'], glass: 'Rocks', garnish: 'Orange peel', ingredients: '30 ml gin\n30 ml Campari\n30 ml sweet vermouth', method: 'Stir with ice until cold. Strain over a large ice cube.' },
  { title: 'Americano', bottles: ['Campari'], glass: 'Highball', garnish: 'Orange slice', ingredients: '45 ml Campari\n45 ml sweet vermouth\nSoda water', method: 'Build over ice in the glass and top with soda. Stir once.' },
  { title: 'Aperol Spritz', bottles: ['Aperol'], glass: 'Wine glass', garnish: 'Orange slice', ingredients: '90 ml prosecco\n60 ml Aperol\n30 ml soda water', method: 'Fill the glass with ice. Add prosecco, then Aperol, then soda. Stir gently.' },
  { title: 'Paper Plane', bottles: ['Amaro Nonino Quintessentia', 'Aperol'], glass: 'Coupe', garnish: null as string | null, ingredients: '22 ml bourbon\n22 ml Amaro Nonino\n22 ml Aperol\n22 ml lemon juice', method: 'Shake with ice and strain into a chilled glass.' },
  { title: 'Black Manhattan', bottles: ['Averna Amaro'], glass: 'Coupe', garnish: 'Cherry', ingredients: '60 ml rye whiskey\n30 ml Averna\n1 dash Angostura bitters\n1 dash orange bitters', method: 'Stir with ice until cold. Strain into a chilled glass.' },
  { title: 'Hanky Panky', bottles: ['Fernet Branca'], glass: 'Coupe', garnish: 'Orange peel', ingredients: '45 ml gin\n45 ml sweet vermouth\n2 dashes Fernet-Branca', method: 'Stir with ice and strain into a chilled glass.' },
  { title: 'Toronto', bottles: ['Fernet Branca'], glass: 'Coupe', garnish: 'Orange peel', ingredients: '60 ml rye whiskey\n7 ml Fernet-Branca\n7 ml simple syrup\n2 dashes Angostura bitters', method: 'Stir with ice and strain into a chilled glass.' },
  { title: 'Garibaldi', bottles: ['Campari'], glass: 'Highball', garnish: 'Orange wedge', ingredients: '45 ml Campari\n120 ml fresh orange juice', method: 'Pour Campari over ice and top with freshly squeezed, frothy orange juice.' },
  { title: 'Cynar Julep', bottles: ['Cynar'], glass: 'Highball', garnish: 'Mint sprig', ingredients: '60 ml Cynar\n15 ml lemon juice\n15 ml simple syrup\n8 mint leaves\nSoda water', method: 'Press the mint lightly with the syrup in the glass. Add Cynar, lemon and crushed ice, stir, and top with soda.' },
  { title: 'Montenegro and tonic', bottles: ['Amaro Montenegro'], glass: 'Highball', garnish: 'Orange slice', ingredients: '45 ml Amaro Montenegro\n120 ml tonic water', method: 'Build over ice and stir once.' },
  { title: "Boulevardier", bottles: ["Campari"], glass: "Rocks", garnish: "Orange peel", ingredients: "45 ml bourbon\n30 ml Campari\n30 ml sweet vermouth", method: "Stir with ice until cold. Strain over a large ice cube." },
  { title: "Old Pal", bottles: ["Campari"], glass: "Coupe", garnish: "Lemon peel", ingredients: "45 ml rye whiskey\n22 ml Campari\n22 ml dry vermouth", method: "Stir with ice and strain into a chilled glass." },
  { title: "Jungle Bird", bottles: ["Campari"], glass: "Rocks", garnish: "Pineapple wedge", ingredients: "45 ml dark rum\n22 ml Campari\n45 ml pineapple juice\n15 ml lime juice\n15 ml demerara syrup", method: "Shake with ice and strain over fresh ice." },
  { title: "Negroni Sbagliato", bottles: ["Campari"], glass: "Rocks", garnish: "Orange slice", ingredients: "30 ml Campari\n30 ml sweet vermouth\n90 ml prosecco", method: "Build Campari and vermouth over ice, top with prosecco and stir once." },
  { title: "Milano-Torino", bottles: ["Campari"], glass: "Rocks", garnish: "Orange slice", ingredients: "45 ml Campari\n45 ml sweet vermouth", method: "Build over ice and stir." },
  { title: "Campari Soda", bottles: ["Campari"], glass: "Highball", garnish: "Orange slice", ingredients: "60 ml Campari\n120 ml soda water", method: "Pour chilled Campari over ice and top with soda." },
  { title: "Left Hand", bottles: ["Campari"], glass: "Coupe", garnish: "Cherry", ingredients: "45 ml bourbon\n22 ml Campari\n22 ml sweet vermouth\n2 dashes chocolate bitters", method: "Stir with ice and strain into a chilled glass." },
  { title: "Rosita", bottles: ["Campari"], glass: "Rocks", garnish: "Lemon peel", ingredients: "45 ml reposado tequila\n15 ml Campari\n15 ml sweet vermouth\n15 ml dry vermouth\n1 dash Angostura bitters", method: "Stir with ice and strain over fresh ice." },
  { title: "Siesta", bottles: ["Campari"], glass: "Coupe", garnish: "Grapefruit peel", ingredients: "60 ml blanco tequila\n15 ml Campari\n15 ml lime juice\n15 ml grapefruit juice\n22 ml simple syrup", method: "Shake with ice and strain into a chilled glass." },
  { title: "Enzoni", bottles: ["Campari"], glass: "Rocks", garnish: "Green grapes", ingredients: "30 ml gin\n30 ml Campari\n22 ml lemon juice\n15 ml simple syrup\n5 green grapes", method: "Crush the grapes in the shaker. Add the rest, shake with ice and strain over fresh ice." },
  { title: "Cardinale", bottles: ["Campari"], glass: "Coupe", garnish: "Lemon peel", ingredients: "30 ml gin\n30 ml Campari\n30 ml dry vermouth", method: "Stir with ice and strain into a chilled glass." },
  { title: "Kingston Negroni", bottles: ["Campari"], glass: "Rocks", garnish: "Orange peel", ingredients: "30 ml Jamaican rum\n30 ml Campari\n30 ml sweet vermouth", method: "Stir with ice and strain over a large ice cube." },
  { title: "Naked and Famous", bottles: ["Aperol"], glass: "Coupe", garnish: null, ingredients: "22 ml mezcal\n22 ml Aperol\n22 ml yellow Chartreuse\n22 ml lime juice", method: "Shake with ice and strain into a chilled glass." },
  { title: "Division Bell", bottles: ["Aperol"], glass: "Coupe", garnish: "Grapefruit peel", ingredients: "30 ml mezcal\n22 ml Aperol\n15 ml maraschino liqueur\n22 ml lime juice", method: "Shake with ice and strain into a chilled glass." },
  { title: "Intro to Aperol", bottles: ["Aperol"], glass: "Coupe", garnish: "Orange peel", ingredients: "60 ml Aperol\n30 ml gin\n22 ml lemon juice\n7 ml simple syrup\n1 dash Angostura bitters", method: "Shake with ice and strain into a chilled glass." },
  { title: "Bitter Giuseppe", bottles: ["Cynar"], glass: "Rocks", garnish: "Lemon peel", ingredients: "60 ml Cynar\n30 ml sweet vermouth\n7 ml lemon juice\n6 dashes orange bitters", method: "Stir with ice and strain over a large ice cube." },
  { title: "Little Italy", bottles: ["Cynar"], glass: "Coupe", garnish: "Cherry", ingredients: "60 ml rye whiskey\n22 ml sweet vermouth\n15 ml Cynar", method: "Stir with ice and strain into a chilled glass." },
  { title: "Trident", bottles: ["Cynar"], glass: "Coupe", garnish: "Lemon peel", ingredients: "30 ml aquavit\n30 ml Cynar\n30 ml fino sherry\n2 dashes peach bitters", method: "Stir with ice and strain into a chilled glass." },
  { title: "Eeyore's Requiem", bottles: ["Campari", "Cynar", "Fernet Branca"], glass: "Coupe", garnish: "Orange peel", ingredients: "45 ml Campari\n30 ml blanc vermouth\n15 ml gin\n7 ml Cynar\n7 ml Fernet-Branca\n15 drops orange bitters", method: "Stir with ice and strain into a chilled glass." },
  { title: "Art of Choke", bottles: ["Cynar"], glass: "Rocks", garnish: "Mint sprig", ingredients: "30 ml white rum\n30 ml Cynar\n7 ml green Chartreuse\n1 barspoon lime juice\n1 barspoon demerara syrup\n1 mint sprig", method: "Press the mint lightly in the mixing glass, add the rest and stir with ice. Strain over fresh ice." },
  { title: "Cynar Spritz", bottles: ["Cynar"], glass: "Wine glass", garnish: "Orange slice", ingredients: "60 ml Cynar\n90 ml prosecco\n30 ml soda water", method: "Build over ice and stir gently." },
  { title: "Fernet con Coca", bottles: ["Fernet Branca"], glass: "Highball", garnish: null, ingredients: "50 ml Fernet-Branca\n150 ml cola", method: "Pour the Fernet over ice and top slowly with cola." },
  { title: "Fanciulli", bottles: ["Fernet Branca"], glass: "Coupe", garnish: null, ingredients: "45 ml bourbon\n22 ml sweet vermouth\n7 ml Fernet-Branca", method: "Stir with ice and strain into a chilled glass." },
  { title: "Industry Sour", bottles: ["Fernet Branca"], glass: "Coupe", garnish: null, ingredients: "30 ml Fernet-Branca\n30 ml green Chartreuse\n30 ml lime juice\n30 ml simple syrup", method: "Shake with ice and strain into a chilled glass." },
  { title: "Newark", bottles: ["Fernet Branca"], glass: "Coupe", garnish: null, ingredients: "60 ml apple brandy\n30 ml sweet vermouth\n7 ml Fernet-Branca\n7 ml maraschino liqueur", method: "Stir with ice and strain into a chilled glass." },
  { title: "Don't Give Up the Ship", bottles: ["Fernet Branca"], glass: "Coupe", garnish: "Orange peel", ingredients: "45 ml gin\n15 ml orange curaçao\n15 ml sweet vermouth\n15 ml Fernet-Branca\n1 dash orange bitters", method: "Stir with ice and strain into a chilled glass." },
  { title: "M&M", bottles: ["Amaro Montenegro"], glass: "Rocks", garnish: null, ingredients: "30 ml Amaro Montenegro\n30 ml mezcal", method: "Pour both into the glass. Serve neat or over one large ice cube." },
  { title: "White Negroni", bottles: ["Suze"], glass: "Rocks", garnish: "Lemon peel", ingredients: "45 ml gin\n30 ml Lillet Blanc\n22 ml Suze", method: "Stir with ice and strain over a large ice cube." },
  { title: "Suze and tonic", bottles: ["Suze"], glass: "Highball", garnish: "Lemon slice", ingredients: "45 ml Suze\n120 ml tonic water", method: "Build over ice and stir once." },
  { title: "Harvey Wallbanger", bottles: ["Galliano L'Autentico"], glass: "Highball", garnish: "Orange slice", ingredients: "45 ml vodka\n90 ml orange juice\n15 ml Galliano", method: "Build vodka and orange juice over ice. Float the Galliano on top." },
  { title: "Golden Cadillac", bottles: ["Galliano L'Autentico"], glass: "Coupe", garnish: null, ingredients: "30 ml Galliano\n30 ml white crème de cacao\n30 ml cream", method: "Shake hard with ice and strain into a chilled glass." },
  { title: "Yellow Bird", bottles: ["Galliano L'Autentico"], glass: "Coupe", garnish: null, ingredients: "45 ml white rum\n15 ml Galliano\n15 ml triple sec\n15 ml lime juice", method: "Shake with ice and strain into a chilled glass." },
  { title: "Italicus Spritz", bottles: ["Italicus"], glass: "Wine glass", garnish: "Three green olives", ingredients: "50 ml Italicus\n100 ml prosecco", method: "Build over ice and stir gently." },
  { title: "Select Spritz", bottles: ["Aperitivo Select (a Venezia favorite)"], glass: "Wine glass", garnish: "Green olive", ingredients: "90 ml prosecco\n60 ml Select\n30 ml soda water", method: "Build over ice and stir gently." },
  { title: "Corpse Reviver No. 2", bottles: ["Cocchi Americano Aperitif"], glass: "Coupe", garnish: null, ingredients: "22 ml gin\n22 ml Cocchi Americano\n22 ml orange liqueur\n22 ml lemon juice\nAbsinthe, to rinse the glass", method: "Rinse a chilled glass with absinthe. Shake the rest with ice and strain in." },
  { title: "Byrrh Cassis", bottles: ["Byrrh Grand Quinquina Aperitif"], glass: "Highball", garnish: "Lemon peel", ingredients: "45 ml Byrrh\n10 ml crème de cassis\nSoda water", method: "Build over ice and top with soda." },
  { title: "Picon Punch", bottles: ["Amer Picon"], glass: "Highball", garnish: "Lemon peel", ingredients: "60 ml Amer Picon\n7 ml grenadine\nSoda water\n15 ml brandy", method: "Build the Picon and grenadine over ice, top with soda and float the brandy." },
  { title: "Brooklyn", bottles: ["Amer Picon"], glass: "Coupe", garnish: null, ingredients: "60 ml rye whiskey\n30 ml dry vermouth\n7 ml maraschino liqueur\n7 ml Amer Picon", method: "Stir with ice and strain into a chilled glass." },
  { title: "Beton", bottles: ["Becherovka"], glass: "Highball", garnish: "Lemon slice", ingredients: "45 ml Becherovka\n120 ml tonic water", method: "Build over ice and stir once." },
  { title: "Chicago Handshake", bottles: ["Jeppson's Malört"], glass: "Shot glass", garnish: null, ingredients: "30 ml Jeppson's Malört\n1 can of lager", method: "Drink the shot, then the beer." },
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
