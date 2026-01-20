import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Map intensity levels to numeric ranges
const intensityToValue = {
  strong: () => 7 + Math.random() * 3, // 7-10
  moderate: () => 4 + Math.random() * 3, // 4-7
  low: () => 1 + Math.random() * 3, // 1-4
};

// Map flavor descriptor names to FlavorProfile field names
const flavorFieldMap: { [key: string]: string } = {
  'bitter': 'bitterness',
  'sweet': 'sweetness',
  'citrus': 'citrus',
  'orange': 'citrus',
  'fruity': 'darkFruit',
  'berry': 'darkFruit',
  'spice': 'warmSpices',
  'minty': 'mint',
  'herbal': 'herbalGrassy',
  'grassy': 'herbalGrassy',
  'woody': 'woodResin',
  'piney': 'woodResin',
  'floral': 'floral',
  'vegetal': 'vegetal',
  'artichoke': 'vegetal',
  'nutty': 'nutty',
  'vanilla': 'vanilla',
  'dark': 'cocoa',
  'smoky': 'smokyRoasty',
  'earthy': 'woodResin',
  'cola': 'warmSpices',
  'anise': 'herbalGrassy',
  'pepper': 'warmSpices',
  'salty': 'bitterness',
};

async function main() {
  console.log('🎨 Generating flavor profiles for amaros based on their styles...\n');

  // Get all style categories with their flavor intensities
  const styles = await prisma.styleCategory.findMany({
    include: {
      flavorIntensities: {
        include: {
          flavorDescriptor: true,
        },
      },
    },
  });

  console.log(`Found ${styles.length} style categories\n`);

  // Get all amaros with styles but without flavor profiles
  const amaros = await prisma.amaro.findMany({
    where: {
      styleId: { not: null },
      flavorProfile: null,
    },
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
    },
  });

  console.log(`Found ${amaros.length} amaros without flavor profiles\n`);

  let created = 0;

  for (const amaro of amaros) {
    if (!amaro.style?.flavorIntensities) continue;

    // Initialize all flavor values to 0
    const flavorProfile: any = {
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

    // Map style intensities to flavor profile values
    for (const intensity of amaro.style.flavorIntensities) {
      const flavorName = intensity.flavorDescriptor.name.toLowerCase();
      const fieldName = flavorFieldMap[flavorName];

      if (fieldName && intensityToValue[intensity.intensity.toLowerCase() as keyof typeof intensityToValue]) {
        const valueGenerator = intensityToValue[intensity.intensity.toLowerCase() as keyof typeof intensityToValue];
        const currentValue = flavorProfile[fieldName] || 0;

        // Add to existing value if multiple descriptors map to same field
        flavorProfile[fieldName] = Math.min(10, currentValue + valueGenerator());
      }
    }

    // Round all values to 1 decimal place
    Object.keys(flavorProfile).forEach(key => {
      flavorProfile[key] = Math.round(flavorProfile[key] * 10) / 10;
    });

    // Only create if we have at least one non-zero value
    const hasData = Object.values(flavorProfile).some((v: any) => v > 0);

    if (hasData) {
      await prisma.flavorProfile.create({
        data: {
          amaroId: amaro.id,
          ...flavorProfile,
        },
      });
      created++;

      if (created % 50 === 0) {
        console.log(`  Created ${created} flavor profiles...`);
      }
    }
  }

  console.log(`\n✅ Created ${created} flavor profiles!`);
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
