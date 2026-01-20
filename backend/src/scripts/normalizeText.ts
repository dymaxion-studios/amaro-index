import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Convert to title case (initial cap for each word)
function toTitleCase(str: string | null | undefined): string | null {
  if (!str) return null;

  // List of words that should stay lowercase (unless they're the first word)
  const lowercase = ['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'by', 'of', 'in'];

  return str
    .toLowerCase()
    .split(' ')
    .map((word, index) => {
      // Always capitalize first word
      if (index === 0) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }
      // Keep certain words lowercase unless they start a sentence
      if (lowercase.includes(word)) {
        return word;
      }
      // Capitalize other words
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ')
    .trim();
}

// Normalize and trim whitespace
function normalize(str: string | null | undefined): string | null {
  if (!str) return null;
  return str.replace(/\s+/g, ' ').trim();
}

async function main() {
  console.log('🔧 Normalizing all text data...\n');

  // 1. Normalize Amaros
  console.log('📝 Normalizing amaro names...');
  const amaros = await prisma.amaro.findMany();
  let count = 0;
  for (const amaro of amaros) {
    const normalized = normalize(amaro.name);
    if (normalized && normalized !== amaro.name) {
      await prisma.amaro.update({
        where: { id: amaro.id },
        data: { name: normalized },
      });
      count++;
    }
  }
  console.log(`✓ Normalized ${count} amaro names\n`);

  // 2. Normalize Manufacturers
  console.log('🏭 Normalizing manufacturer names...');
  const manufacturers = await prisma.manufacturer.findMany();
  count = 0;
  for (const manufacturer of manufacturers) {
    const normalized = toTitleCase(normalize(manufacturer.name));
    if (normalized && normalized !== manufacturer.name) {
      try {
        await prisma.manufacturer.update({
          where: { id: manufacturer.id },
          data: { name: normalized },
        });
        count++;
      } catch (error) {
        // Skip if duplicate name exists
        console.log(`  Skipped: ${manufacturer.name} (duplicate)`);
      }
    }
  }
  console.log(`✓ Normalized ${count} manufacturer names\n`);

  // 3. Normalize Locations
  console.log('🌍 Normalizing location data...');
  const locations = await prisma.location.findMany();
  count = 0;
  for (const location of locations) {
    const normalizedCity = toTitleCase(normalize(location.city));
    const normalizedRegion = toTitleCase(normalize(location.region));
    const normalizedCountry = toTitleCase(normalize(location.country));

    if (
      (normalizedCity !== location.city) ||
      (normalizedRegion !== location.region) ||
      (normalizedCountry !== location.country)
    ) {
      try {
        await prisma.location.update({
          where: { id: location.id },
          data: {
            city: normalizedCity,
            region: normalizedRegion,
            country: normalizedCountry,
          },
        });
        count++;
      } catch (error) {
        console.log(`  Skipped: ${location.city}, ${location.country} (duplicate)`);
      }
    }
  }
  console.log(`✓ Normalized ${count} locations\n`);

  // 4. Normalize Style Categories
  console.log('🎨 Normalizing style category names...');
  const styles = await prisma.styleCategory.findMany();
  count = 0;
  for (const style of styles) {
    const normalized = toTitleCase(normalize(style.name));
    const normalizedDesc = normalize(style.description);
    const normalizedColor = normalize(style.colorDescription);
    const normalizedExamples = normalize(style.examples);

    if (
      (normalized !== style.name) ||
      (normalizedDesc !== style.description) ||
      (normalizedColor !== style.colorDescription) ||
      (normalizedExamples !== style.examples)
    ) {
      try {
        await prisma.styleCategory.update({
          where: { id: style.id },
          data: {
            name: normalized || style.name,
            description: normalizedDesc,
            colorDescription: normalizedColor,
            examples: normalizedExamples,
          },
        });
        count++;
      } catch (error) {
        console.log(`  Skipped: ${style.name} (duplicate)`);
      }
    }
  }
  console.log(`✓ Normalized ${count} style categories\n`);

  // 5. Normalize Flavor Descriptors
  console.log('👅 Normalizing flavor descriptors...');
  const flavors = await prisma.flavorDescriptor.findMany();
  count = 0;
  for (const flavor of flavors) {
    const normalized = toTitleCase(normalize(flavor.name));
    if (normalized && normalized !== flavor.name) {
      try {
        await prisma.flavorDescriptor.update({
          where: { id: flavor.id },
          data: { name: normalized },
        });
        count++;
      } catch (error) {
        console.log(`  Skipped: ${flavor.name} (duplicate)`);
      }
    }
  }
  console.log(`✓ Normalized ${count} flavor descriptors\n`);

  // 6. Normalize Tasting Notes
  console.log('📖 Normalizing tasting notes...');
  const tastingNotes = await prisma.tastingNote.findMany();
  count = 0;
  for (const note of tastingNotes) {
    const normalizedColor = normalize(note.color);
    const normalizedNose = normalize(note.nose);
    const normalizedTaste = normalize(note.taste);
    const normalizedAftertaste = normalize(note.aftertaste);
    const normalizedOpinion = normalize(note.opinion);

    if (
      (normalizedColor !== note.color) ||
      (normalizedNose !== note.nose) ||
      (normalizedTaste !== note.taste) ||
      (normalizedAftertaste !== note.aftertaste) ||
      (normalizedOpinion !== note.opinion)
    ) {
      await prisma.tastingNote.update({
        where: { id: note.id },
        data: {
          color: normalizedColor,
          nose: normalizedNose,
          taste: normalizedTaste,
          aftertaste: normalizedAftertaste,
          opinion: normalizedOpinion,
        },
      });
      count++;
    }

    if (count % 50 === 0 && count > 0) {
      console.log(`  Processed ${count} tasting notes...`);
    }
  }
  console.log(`✓ Normalized ${count} tasting notes\n`);

  // 7. Normalize Reviewers
  console.log('👥 Normalizing reviewer names...');
  const reviewers = await prisma.reviewer.findMany();
  count = 0;
  for (const reviewer of reviewers) {
    // Don't normalize URLs
    if (reviewer.name.startsWith('http')) continue;

    const normalized = normalize(reviewer.name);
    if (normalized && normalized !== reviewer.name) {
      try {
        await prisma.reviewer.update({
          where: { id: reviewer.id },
          data: { name: normalized },
        });
        count++;
      } catch (error) {
        console.log(`  Skipped: ${reviewer.name} (duplicate)`);
      }
    }
  }
  console.log(`✓ Normalized ${count} reviewer names\n`);

  console.log('✅ Text normalization complete!');
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
