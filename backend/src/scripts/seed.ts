import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { parseTastingNotesCsv } from './parseTastingNotes';
import { parseVarietiesCsv } from './parseVarieties';
import { parseMapAlignmentCsv } from './parseMapAlignment';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Paths to CSV files
  const seedsPath = path.join(__dirname, '../../../seeds');
  const tastingNotesPath = path.join(seedsPath, 'Amaro General Flavor Profiles (from Reddit wiki) - Tasting Notes.csv');
  const varietiesPath = path.join(seedsPath, 'Amaro General Flavor Profiles (from Reddit wiki) - Amaro Varieties.csv');
  const mapAlignmentPath = path.join(seedsPath, 'Amaro General Flavor Profiles (from Reddit wiki) - Map alignment.csv');

  // Parse all CSV files
  console.log('\n📖 Parsing CSV files...');
  const [tastingNotes, varieties, mappings] = await Promise.all([
    parseTastingNotesCsv(tastingNotesPath),
    parseVarietiesCsv(varietiesPath),
    parseMapAlignmentCsv(mapAlignmentPath),
  ]);

  console.log(`✓ Parsed ${tastingNotes.length} tasting notes`);
  console.log(`✓ Parsed ${varieties.length} style categories`);
  console.log(`✓ Parsed ${mappings.length} mappings`);

  // 1. Seed Style Categories and Flavor Descriptors
  console.log('\n📝 Seeding style categories and flavor descriptors...');

  const flavorDescriptorMap = new Map<string, string>();
  const allFlavors = new Set<string>();

  // Collect all unique flavors
  varieties.forEach(category => {
    category.flavorIntensities.forEach(fi => {
      allFlavors.add(fi.flavor);
    });
  });

  // Create flavor descriptors
  for (const flavor of allFlavors) {
    const descriptor = await prisma.flavorDescriptor.upsert({
      where: { name: flavor },
      update: {},
      create: { name: flavor },
    });
    flavorDescriptorMap.set(flavor, descriptor.id);
  }

  console.log(`✓ Created ${flavorDescriptorMap.size} flavor descriptors`);

  // Create style categories with their flavor intensities
  const styleCategoryMap = new Map<string, string>();

  for (const category of varieties) {
    const styleCategory = await prisma.styleCategory.upsert({
      where: { name: category.name },
      update: {
        description: category.description,
        colorDescription: category.colorDescription,
        examples: category.examples,
      },
      create: {
        name: category.name,
        description: category.description,
        colorDescription: category.colorDescription,
        examples: category.examples,
      },
    });

    styleCategoryMap.set(category.name, styleCategory.id);

    // Create flavor intensities for this style
    for (const fi of category.flavorIntensities) {
      const descriptorId = flavorDescriptorMap.get(fi.flavor);
      if (descriptorId) {
        await prisma.styleFlavorIntensity.upsert({
          where: {
            styleCategoryId_flavorDescriptorId: {
              styleCategoryId: styleCategory.id,
              flavorDescriptorId: descriptorId,
            },
          },
          update: { intensity: fi.intensity },
          create: {
            styleCategoryId: styleCategory.id,
            flavorDescriptorId: descriptorId,
            intensity: fi.intensity,
          },
        });
      }
    }
  }

  console.log(`✓ Created ${styleCategoryMap.size} style categories`);

  // 2. Create a combined dataset by merging tasting notes with mappings
  console.log('\n🔗 Merging data sources...');

  const mappingsByName = new Map(mappings.map(m => [m.amaroName.toLowerCase(), m]));

  // 3. Seed Manufacturers
  console.log('\n🏭 Seeding manufacturers...');

  const manufacturerMap = new Map<string, string>();

  const allManufacturers = new Set<string>();
  tastingNotes.forEach(tn => tn.manufacturer && allManufacturers.add(tn.manufacturer));
  mappings.forEach(m => m.manufacturer && allManufacturers.add(m.manufacturer));

  for (const manufacturerName of allManufacturers) {
    const manufacturer = await prisma.manufacturer.upsert({
      where: { name: manufacturerName },
      update: {},
      create: { name: manufacturerName },
    });
    manufacturerMap.set(manufacturerName, manufacturer.id);
  }

  console.log(`✓ Created ${manufacturerMap.size} manufacturers`);

  // 4. Seed Locations
  console.log('\n🌍 Seeding locations...');

  const locationMap = new Map<string, string>();

  const parseLocation = (origin: string | undefined, country: string | undefined) => {
    if (!country) return null;

    let city: string | undefined;
    let region: string | undefined;

    if (origin) {
      const parts = origin.split(',').map(p => p.trim());
      if (parts.length >= 2) {
        city = parts[0];
        region = parts.slice(1, -1).join(', ') || undefined;
      } else if (parts.length === 1 && parts[0] !== country) {
        city = parts[0];
      }
    }

    return { city, region, country };
  };

  const allLocations = new Set<string>();
  tastingNotes.forEach(tn => {
    const loc = parseLocation(tn.origin, tn.country);
    if (loc) allLocations.add(JSON.stringify(loc));
  });
  mappings.forEach(m => {
    const loc = parseLocation(m.origin, m.country);
    if (loc) allLocations.add(JSON.stringify(loc));
  });

  for (const locStr of allLocations) {
    const loc = JSON.parse(locStr);
    const location = await prisma.location.upsert({
      where: {
        city_region_country: {
          city: loc.city || '',
          region: loc.region || '',
          country: loc.country,
        },
      },
      update: {},
      create: {
        city: loc.city,
        region: loc.region,
        country: loc.country,
      },
    });
    locationMap.set(locStr, location.id);
  }

  console.log(`✓ Created ${locationMap.size} locations`);

  // 5. Seed Reviewers
  console.log('\n👥 Seeding reviewers...');

  const reviewerMap = new Map<string, string>();
  const allReviewers = new Set<string>();

  tastingNotes.forEach(tn => {
    if (tn.tastingNote?.reviewer) {
      allReviewers.add(tn.tastingNote.reviewer);
    }
  });

  for (const reviewerName of allReviewers) {
    const reviewer = await prisma.reviewer.upsert({
      where: { name: reviewerName },
      update: {},
      create: {
        name: reviewerName,
        source: reviewerName.startsWith('http') ? reviewerName : undefined,
      },
    });
    reviewerMap.set(reviewerName, reviewer.id);
  }

  console.log(`✓ Created ${reviewerMap.size} reviewers`);

  // 6. Seed Amaros with all related data
  console.log('\n🍾 Seeding amaros...');

  let amaroCount = 0;

  for (const tn of tastingNotes) {
    // Get additional data from mappings
    const mapping = mappingsByName.get(tn.name.toLowerCase());

    // Determine style
    const styleId = tn.style ? styleCategoryMap.get(tn.style) : undefined;

    // Create amaro
    const amaro = await prisma.amaro.upsert({
      where: { name: tn.name },
      update: {
        abv: tn.abv,
        styleId: styleId,
        description: tn.description,
        amarolistUrl: tn.amarolistUrl,
      },
      create: {
        name: tn.name,
        abv: tn.abv,
        styleId: styleId,
        description: tn.description,
        amarolistUrl: tn.amarolistUrl,
      },
    });

    amaroCount++;

    // Add manufacturer relationship
    const manufacturerName = tn.manufacturer || mapping?.manufacturer;
    if (manufacturerName) {
      const manufacturerId = manufacturerMap.get(manufacturerName);
      if (manufacturerId) {
        await prisma.amaroManufacturer.upsert({
          where: {
            amaroId_manufacturerId: {
              amaroId: amaro.id,
              manufacturerId: manufacturerId,
            },
          },
          update: {},
          create: {
            amaroId: amaro.id,
            manufacturerId: manufacturerId,
          },
        });
      }
    }

    // Add location relationship
    const origin = tn.origin || mapping?.origin;
    const country = tn.country || mapping?.country;
    const loc = parseLocation(origin, country);

    if (loc) {
      const locKey = JSON.stringify(loc);
      const locationId = locationMap.get(locKey);
      if (locationId) {
        await prisma.amaroLocation.upsert({
          where: {
            amaroId_locationId: {
              amaroId: amaro.id,
              locationId: locationId,
            },
          },
          update: {},
          create: {
            amaroId: amaro.id,
            locationId: locationId,
            isPrimary: true,
          },
        });
      }
    }

    // Add flavor profile
    if (tn.flavorProfile) {
      await prisma.flavorProfile.upsert({
        where: { amaroId: amaro.id },
        update: tn.flavorProfile,
        create: {
          amaroId: amaro.id,
          ...tn.flavorProfile,
        },
      });
    }

    // Add tasting note
    if (tn.tastingNote) {
      const reviewerId = tn.tastingNote.reviewer
        ? reviewerMap.get(tn.tastingNote.reviewer)
        : undefined;

      await prisma.tastingNote.create({
        data: {
          amaroId: amaro.id,
          reviewerId: reviewerId,
          color: tn.tastingNote.color,
          nose: tn.tastingNote.nose,
          taste: tn.tastingNote.taste,
          aftertaste: tn.tastingNote.aftertaste,
          opinion: tn.tastingNote.opinion,
        },
      });
    }

    if (amaroCount % 50 === 0) {
      console.log(`  Processed ${amaroCount}/${tastingNotes.length} amaros...`);
    }
  }

  console.log(`✓ Created ${amaroCount} amaros`);

  console.log('\n✅ Seed completed successfully!');
}

main()
  .catch((error) => {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
