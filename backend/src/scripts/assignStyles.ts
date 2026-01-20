import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { parseTastingNotesCsv } from './parseTastingNotes';

const prisma = new PrismaClient();

async function main() {
  console.log('🎨 Assigning styles to amaros...\n');

  // Get all style categories
  const styles = await prisma.styleCategory.findMany();
  const styleMap = new Map(styles.map(s => [s.name.toLowerCase(), s.id]));

  console.log(`Found ${styles.length} style categories in database\n`);

  // Parse tasting notes to get amaro names and their styles
  const tastingNotesPath = path.join(__dirname, '../../../seeds/Amaro General Flavor Profiles (from Reddit wiki) - Tasting Notes.csv');
  const tastingNotes = await parseTastingNotesCsv(tastingNotesPath);

  console.log(`Parsed ${tastingNotes.length} tasting notes\n`);

  let updated = 0;

  for (const tn of tastingNotes) {
    if (!tn.style) continue;

    const styleLower = tn.style.toLowerCase();
    const styleId = styleMap.get(styleLower);

    if (styleId) {
      try {
        await prisma.amaro.update({
          where: { name: tn.name },
          data: { styleId },
        });
        updated++;

        if (updated % 50 === 0) {
          console.log(`  Updated ${updated} amaros...`);
        }
      } catch (error) {
        // Amaro might not exist
        console.log(`  Skipped: ${tn.name} (not found)`);
      }
    } else {
      console.log(`  Warning: Style "${tn.style}" not found in database`);
    }
  }

  console.log(`\n✅ Updated ${updated} amaros with their styles!`);
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
