import fs from 'fs';
import { parse } from 'csv-parse';
import path from 'path';

export interface MapAlignmentRow {
  OrderID: string;
  Amaro: string;
  Distillery: string;
  City: string;
  Country: string;
  Status: string;
  'Match?': string;
  'Amaro Name': string;
  Manufacturer: string;
  Origin: string;
  Country2: string; // Second country column
}

export interface ParsedMapping {
  amaroName: string;
  manufacturer?: string;
  origin?: string;
  city?: string;
  country?: string;
  distillery?: string;
  status?: string;
}

function cleanString(value: string | undefined): string | undefined {
  if (!value || value === '' || value === 'NA' || value === '#N/A') {
    return undefined;
  }
  return value.trim();
}

export async function parseMapAlignmentCsv(filePath: string): Promise<ParsedMapping[]> {
  return new Promise((resolve, reject) => {
    const mappings: ParsedMapping[] = [];
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relaxColumnCount: true,
      from_line: 2, // Line 2 is the actual header
    });

    fs.createReadStream(filePath)
      .pipe(parser)
      .on('data', (row: any) => {
        // Use "Amaro Name" if available, otherwise "Amaro"
        const amaroName = cleanString(row['Amaro Name']) || cleanString(row.Amaro);

        if (!amaroName) return;

        const mapping: ParsedMapping = {
          amaroName,
          manufacturer: cleanString(row.Manufacturer),
          origin: cleanString(row.Origin),
          city: cleanString(row.City),
          country: cleanString(row.Country) || cleanString(row['Country2']),
          distillery: cleanString(row.Distillery),
          status: cleanString(row.Status),
        };

        mappings.push(mapping);
      })
      .on('end', () => {
        resolve(mappings);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

// Test the parser
if (require.main === module) {
  const filePath = path.join(__dirname, '../../../seeds/Amaro General Flavor Profiles (from Reddit wiki) - Map alignment.csv');

  parseMapAlignmentCsv(filePath)
    .then((mappings) => {
      console.log(`Parsed ${mappings.length} mappings`);
      console.log('\nSample mapping:');
      console.log(JSON.stringify(mappings[0], null, 2));

      // Show some stats
      const withManufacturer = mappings.filter(m => m.manufacturer).length;
      const withOrigin = mappings.filter(m => m.origin).length;
      const withCountry = mappings.filter(m => m.country).length;

      console.log(`\nStats:`);
      console.log(`- With manufacturer: ${withManufacturer}`);
      console.log(`- With origin: ${withOrigin}`);
      console.log(`- With country: ${withCountry}`);

      // Show unique countries
      const countries = [...new Set(mappings.map(m => m.country).filter(Boolean))];
      console.log(`\nUnique countries: ${countries.length}`);
      console.log(countries.slice(0, 10).join(', '));
    })
    .catch((error) => {
      console.error('Error parsing CSV:', error);
    });
}
