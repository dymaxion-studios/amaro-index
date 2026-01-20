import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

const prisma = new PrismaClient();

// Map flavor descriptor names to FlavorProfile field names
const flavorFieldMap: { [key: string]: keyof FlavorProfileData } = {
  'bitter': 'bitterness',
  'bitterness': 'bitterness',
  'sweet': 'sweetness',
  'sweetness': 'sweetness',
  'citrus': 'citrus',
  'orange': 'citrus',
  'fruity': 'darkFruit',
  'berry': 'darkFruit',
  'dark': 'darkFruit',
  'spice': 'warmSpices',
  'minty': 'mint',
  'mint': 'mint',
  'menthol': 'menthol',
  'herbal': 'herbalGrassy',
  'grassy': 'herbalGrassy',
  'woody': 'woodResin',
  'piney': 'woodResin',
  'floral': 'floral',
  'vegetal': 'vegetal',
  'artichoke': 'vegetal',
  'nutty': 'nutty',
  'vanilla': 'vanilla',
  'cocoa': 'cocoa',
  'smoky': 'smokyRoasty',
  'anise': 'herbalGrassy',
  'pepper': 'warmSpices',
  'salty': 'bitterness',
  'cola': 'warmSpices',
  'sarsaparilla': 'warmSpices',
  'earthy': 'woodResin',
  'cardamom': 'warmSpices',
  'cinchona': 'bitterness',
  'wormwood': 'herbalGrassy',
  'truffle': 'nutty',
};

interface FlavorProfileData {
  bitterness: number;
  sweetness: number;
  citrus: number;
  darkFruit: number;
  warmSpices: number;
  mint: number;
  menthol: number;
  herbalGrassy: number;
  woodResin: number;
  floral: number;
  vegetal: number;
  nutty: number;
  vanilla: number;
  cocoa: number;
  smokyRoasty: number;
}

interface StyleData {
  name: string;
  examples: string[];
  strongFlavors: string[];
  moderateFlavors: string[];
  lowFlavors: string[];
}

function parseVarietiesCsv(filePath: string): Promise<StyleData[]> {
  return new Promise((resolve, reject) => {
    const rows: any[] = [];

    fs.createReadStream(filePath)
      .pipe(csv({ headers: false }))
      .on('data', (row) => rows.push(row))
      .on('end', () => {
        try {
          // Row indices (0-based)
          const styleRow = rows[1]; // Row 2: style names
          const examplesRow = rows[2]; // Row 3: examples
          const strongFlavorRows = rows.slice(5, 15); // Rows 6-15
          const moderateFlavorRows = rows.slice(15, 24); // Rows 16-24
          const lowFlavorRows = rows.slice(24); // Rows 25-36

          const styles: StyleData[] = [];

          // Get all column keys
          const columns = Object.keys(styleRow).filter(k => k !== '0');

          for (const col of columns) {
            const styleName = styleRow[col];
            const examplesStr = examplesRow[col];

            if (!styleName || !examplesStr) continue;

            // Parse examples (comma-separated)
            const examples = examplesStr
              .split(',')
              .map((s: string) => s.trim())
              .filter((s: string) => s.length > 0);

            // Extract strong flavors
            const strongFlavors = strongFlavorRows
              .map(row => row[col])
              .filter((f: string) => f && f.length > 0 && f !== '2');

            // Extract moderate flavors
            const moderateFlavors = moderateFlavorRows
              .map(row => row[col])
              .filter((f: string) => f && f.length > 0 && f !== '1');

            // Extract low flavors
            const lowFlavors = lowFlavorRows
              .map(row => row[col])
              .filter((f: string) => f && f.length > 0);

            styles.push({
              name: styleName,
              examples,
              strongFlavors,
              moderateFlavors,
              lowFlavors,
            });
          }

          resolve(styles);
        } catch (error) {
          reject(error);
        }
      })
      .on('error', reject);
  });
}

function createFlavorProfile(style: StyleData): FlavorProfileData {
  const profile: FlavorProfileData = {
    bitterness: 0,
    sweetness: 0,
    citrus: 0,
    darkFruit: 0,
    warmSpices: 0,
    mint: 0,
    menthol: 0,
    herbalGrassy: 0,
    woodResin: 0,
    floral: 0,
    vegetal: 0,
    nutty: 0,
    vanilla: 0,
    cocoa: 0,
    smokyRoasty: 0,
  };

  // Add strong flavors (7-10 range)
  for (const flavor of style.strongFlavors) {
    const fieldName = flavorFieldMap[flavor.toLowerCase()];
    if (fieldName) {
      const value = 7 + Math.random() * 3;
      profile[fieldName] = Math.max(profile[fieldName], value);
    }
  }

  // Add moderate flavors (4-7 range)
  for (const flavor of style.moderateFlavors) {
    const fieldName = flavorFieldMap[flavor.toLowerCase()];
    if (fieldName) {
      const value = 4 + Math.random() * 3;
      profile[fieldName] = Math.max(profile[fieldName], value);
    }
  }

  // Add low flavors (1-4 range)
  for (const flavor of style.lowFlavors) {
    const fieldName = flavorFieldMap[flavor.toLowerCase()];
    if (fieldName) {
      const value = 1 + Math.random() * 3;
      profile[fieldName] = Math.max(profile[fieldName], value);
    }
  }

  // Round all values to 1 decimal place
  Object.keys(profile).forEach(key => {
    profile[key as keyof FlavorProfileData] = Math.round(profile[key as keyof FlavorProfileData] * 10) / 10;
  });

  return profile;
}

async function main() {
  console.log('🎨 Populating flavor profiles from Amaro Varieties CSV...\n');

  const csvPath = path.join(__dirname, '../../../seeds/Amaro General Flavor Profiles (from Reddit wiki) - Amaro Varieties.csv');

  console.log('📖 Parsing CSV...');
  const styles = await parseVarietiesCsv(csvPath);
  console.log(`✓ Parsed ${styles.length} styles with examples\n`);

  let updated = 0;
  let created = 0;
  let notFound = 0;

  for (const style of styles) {
    console.log(`\n🔍 Processing style: ${style.name}`);
    console.log(`   Examples: ${style.examples.length}`);
    console.log(`   Strong flavors: ${style.strongFlavors.length}`);
    console.log(`   Moderate flavors: ${style.moderateFlavors.length}`);
    console.log(`   Low flavors: ${style.lowFlavors.length}`);

    for (const exampleName of style.examples) {
      // Try to find the amaro by name (case-sensitive for SQLite)
      const amaro = await prisma.amaro.findFirst({
        where: {
          name: {
            contains: exampleName,
          },
        },
        include: {
          flavorProfile: true,
        },
      });

      if (!amaro) {
        console.log(`  ⚠️  Amaro not found: ${exampleName}`);
        notFound++;
        continue;
      }

      // Generate flavor profile for this style
      const flavorData = createFlavorProfile(style);

      if (amaro.flavorProfile) {
        // Update existing profile
        await prisma.flavorProfile.update({
          where: { id: amaro.flavorProfile.id },
          data: flavorData,
        });
        console.log(`  ✓ Updated: ${amaro.name}`);
        updated++;
      } else {
        // Create new profile
        await prisma.flavorProfile.create({
          data: {
            amaroId: amaro.id,
            ...flavorData,
          },
        });
        console.log(`  ✓ Created: ${amaro.name}`);
        created++;
      }
    }
  }

  console.log(`\n✅ Complete!`);
  console.log(`   Created: ${created} new flavor profiles`);
  console.log(`   Updated: ${updated} existing flavor profiles`);
  console.log(`   Not found: ${notFound} amaros`);
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
