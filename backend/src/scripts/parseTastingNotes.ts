import fs from 'fs';
import { parse } from 'csv-parse';
import path from 'path';

export interface TastingNoteRow {
  Name: string;
  'Bitterness (0-4)': string;
  Sweetness: string;
  Color: string;
  Nose: string;
  Style: string;
  Taste: string;
  'Citrus (0-4)': string;
  'Dark Fruit': string;
  'Warm Spices': string;
  Mint: string;
  Menthol: string;
  'Herbal/Grassy': string;
  'Wood/Resin': string;
  Floral: string;
  Vegetal: string;
  Nutty: string;
  Vanilla: string;
  Cocoa: string;
  'Smoky/Roasty': string;
  Body: string;
  Balance: string;
  Linger: string;
  ABV: string;
  Aftertaste: string;
  '@dropdown': string;
  'Opinion review': string;
  Reviewer: string;
  Origin: string;
  Country: string;
  Manufacturer: string;
  amarolist: string;
  Mark: string;
}

export interface ParsedAmaro {
  name: string;
  abv?: number;
  style?: string;
  description?: string;
  amarolistUrl?: string;

  // Location data
  origin?: string;
  country?: string;

  // Manufacturer data
  manufacturer?: string;

  // Flavor profile
  flavorProfile?: {
    bitterness?: number;
    sweetness?: number;
    citrus?: number;
    darkFruit?: number;
    warmSpices?: number;
    mint?: number;
    menthol?: number;
    herbalGrassy?: number;
    woodResin?: number;
    floral?: number;
    vegetal?: number;
    nutty?: number;
    vanilla?: number;
    cocoa?: number;
    smokyRoasty?: number;
    body?: string;
    balance?: string;
    linger?: string;
  };

  // Tasting note
  tastingNote?: {
    color?: string;
    nose?: string;
    taste?: string;
    aftertaste?: string;
    opinion?: string;
    reviewer?: string;
  };
}

function parseNumericField(value: string | undefined): number | undefined {
  if (!value || value === '' || value === 'NA' || value === '#N/A') {
    return undefined;
  }
  const parsed = parseFloat(value);
  return isNaN(parsed) ? undefined : parsed;
}

function parseABV(abv: string | undefined): number | undefined {
  if (!abv) return undefined;
  const match = abv.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : undefined;
}

function cleanString(value: string | undefined): string | undefined {
  if (!value || value === '' || value === 'NA' || value === '#N/A') {
    return undefined;
  }
  return value.trim();
}

export async function parseTastingNotesCsv(filePath: string): Promise<ParsedAmaro[]> {
  return new Promise((resolve, reject) => {
    const amaros: ParsedAmaro[] = [];
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relaxColumnCount: true,
    });

    fs.createReadStream(filePath)
      .pipe(parser)
      .on('data', (row: TastingNoteRow) => {
        // Skip legend rows and empty names
        if (!row.Name ||
            row.Name.toLowerCase().includes('legend') ||
            row.Name.toLowerCase().includes('==') ||
            row.Name === 'Name') {
          return;
        }

        const amaro: ParsedAmaro = {
          name: row.Name,
          abv: parseABV(row.ABV),
          style: cleanString(row.Style),
          amarolistUrl: cleanString(row.amarolist),
          origin: cleanString(row.Origin),
          country: cleanString(row.Country),
          manufacturer: cleanString(row.Manufacturer),
        };

        // Parse flavor profile if any data exists
        const hasFlavorData =
          row['Bitterness (0-4)'] || row.Sweetness || row['Citrus (0-4)'] ||
          row['Dark Fruit'] || row['Warm Spices'] || row.Mint || row.Menthol ||
          row['Herbal/Grassy'] || row['Wood/Resin'] || row.Floral || row.Vegetal ||
          row.Nutty || row.Vanilla || row.Cocoa || row['Smoky/Roasty'] ||
          row.Body || row.Balance || row.Linger;

        if (hasFlavorData) {
          amaro.flavorProfile = {
            bitterness: parseNumericField(row['Bitterness (0-4)']),
            sweetness: parseNumericField(row.Sweetness),
            citrus: parseNumericField(row['Citrus (0-4)']),
            darkFruit: parseNumericField(row['Dark Fruit']),
            warmSpices: parseNumericField(row['Warm Spices']),
            mint: parseNumericField(row.Mint),
            menthol: parseNumericField(row.Menthol),
            herbalGrassy: parseNumericField(row['Herbal/Grassy']),
            woodResin: parseNumericField(row['Wood/Resin']),
            floral: parseNumericField(row.Floral),
            vegetal: parseNumericField(row.Vegetal),
            nutty: parseNumericField(row.Nutty),
            vanilla: parseNumericField(row.Vanilla),
            cocoa: parseNumericField(row.Cocoa),
            smokyRoasty: parseNumericField(row['Smoky/Roasty']),
            body: cleanString(row.Body),
            balance: cleanString(row.Balance),
            linger: cleanString(row.Linger),
          };
        }

        // Parse tasting note if any descriptive data exists
        const hasTastingData =
          row.Color || row.Nose || row.Taste || row.Aftertaste || row['Opinion review'];

        if (hasTastingData) {
          amaro.tastingNote = {
            color: cleanString(row.Color),
            nose: cleanString(row.Nose),
            taste: cleanString(row.Taste),
            aftertaste: cleanString(row.Aftertaste),
            opinion: cleanString(row['Opinion review']),
            reviewer: cleanString(row.Reviewer),
          };
        }

        amaros.push(amaro);
      })
      .on('end', () => {
        resolve(amaros);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

// Test the parser
if (require.main === module) {
  const filePath = path.join(__dirname, '../../../seeds/Amaro General Flavor Profiles (from Reddit wiki) - Tasting Notes.csv');

  parseTastingNotesCsv(filePath)
    .then((amaros) => {
      console.log(`Parsed ${amaros.length} amaros`);
      console.log('\nSample amaro:');
      console.log(JSON.stringify(amaros[0], null, 2));

      // Show some stats
      const withFlavorProfile = amaros.filter(a => a.flavorProfile).length;
      const withTastingNote = amaros.filter(a => a.tastingNote).length;
      const withManufacturer = amaros.filter(a => a.manufacturer).length;

      console.log(`\nStats:`);
      console.log(`- With flavor profiles: ${withFlavorProfile}`);
      console.log(`- With tasting notes: ${withTastingNote}`);
      console.log(`- With manufacturer: ${withManufacturer}`);
    })
    .catch((error) => {
      console.error('Error parsing CSV:', error);
    });
}
