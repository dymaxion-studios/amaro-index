import fs from 'fs';
import { parse } from 'csv-parse';
import path from 'path';

export interface StyleCategoryData {
  name: string;
  description?: string;
  colorDescription?: string;
  examples?: string;
  flavorIntensities: {
    flavor: string;
    intensity: 'strong' | 'moderate' | 'low';
  }[];
}

interface RowData {
  [key: string]: string;
}

export async function parseVarietiesCsv(filePath: string): Promise<StyleCategoryData[]> {
  return new Promise((resolve, reject) => {
    const rows: RowData[] = [];
    const parser = parse({
      columns: false,
      skip_empty_lines: true,
      trim: true,
      relaxColumnCount: true,
    });

    fs.createReadStream(filePath)
      .pipe(parser)
      .on('data', (row: string[]) => {
        rows.push(row);
      })
      .on('end', () => {
        try {
          const categories = parseFlavorMatrix(rows);
          resolve(categories);
        } catch (error) {
          reject(error);
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

function parseFlavorMatrix(rows: string[][]): StyleCategoryData[] {
  const categories: StyleCategoryData[] = [];

  // Row 0: empty header
  // Row 1: "bittered liqueur type" label, then category names
  // Row 2: "examples", then example amaros for each category
  // Row 3: "color", then color descriptions
  // Row 4: "alcohol %"
  // Row 5+: Flavor rows with intensity labels

  const categoryNames = rows[1].slice(1).filter(name => name && name.trim() !== '');
  const examples = rows[2].slice(1);
  const colors = rows[3].slice(1);

  // Initialize categories
  categoryNames.forEach((name, index) => {
    categories.push({
      name: name.trim(),
      description: undefined,
      colorDescription: colors[index]?.trim() || undefined,
      examples: examples[index]?.trim() || undefined,
      flavorIntensities: [],
    });
  });

  // Process flavor rows
  // Row 5 (index 5) starts "strong flavors"
  // Then continues until we hit "moderate flavors"
  // Then continues until we hit "low/no flavors"

  let currentIntensity: 'strong' | 'moderate' | 'low' | null = null;

  for (let i = 5; i < rows.length; i++) {
    const row = rows[i];
    const label = row[0]?.toLowerCase() || '';

    // Check for intensity section markers
    if (label.includes('strong')) {
      currentIntensity = 'strong';
      // Process this row too - it has flavors
    } else if (label.includes('moderate')) {
      currentIntensity = 'moderate';
      // Process this row too - it has flavors
    } else if (label.includes('low') || label.includes('no flavor')) {
      currentIntensity = 'low';
      // Process this row too - it has flavors
    }

    // Skip if we haven't found an intensity section yet
    if (!currentIntensity) continue;

    // Process each category column (skip column 0 which is the label)
    for (let catIndex = 0; catIndex < categories.length; catIndex++) {
      const cellValue = row[catIndex + 1]?.trim();
      // Add flavors that aren't empty and aren't the numbers "1" or "2"
      if (cellValue && cellValue !== '' && cellValue !== '2' && cellValue !== '1') {
        categories[catIndex].flavorIntensities.push({
          flavor: cellValue,
          intensity: currentIntensity,
        });
      }
    }
  }

  return categories;
}

// Test the parser
if (require.main === module) {
  const filePath = path.join(__dirname, '../../../seeds/Amaro General Flavor Profiles (from Reddit wiki) - Amaro Varieties.csv');

  parseVarietiesCsv(filePath)
    .then((categories) => {
      console.log(`Parsed ${categories.length} style categories`);
      console.log('\nSample category:');
      console.log(JSON.stringify(categories[0], null, 2));

      // Show flavor count for each category
      console.log('\nFlavor counts by category:');
      categories.forEach(cat => {
        const strong = cat.flavorIntensities.filter(f => f.intensity === 'strong').length;
        const moderate = cat.flavorIntensities.filter(f => f.intensity === 'moderate').length;
        const low = cat.flavorIntensities.filter(f => f.intensity === 'low').length;
        console.log(`${cat.name}: ${strong} strong, ${moderate} moderate, ${low} low`);
      });
    })
    .catch((error) => {
      console.error('Error parsing CSV:', error);
    });
}
