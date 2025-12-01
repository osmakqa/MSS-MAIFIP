import { MaifipRecord } from '../types';

// The ID of the provided Google Sheet
const SHEET_ID = '1nLkhUy9yXpw9-C8wLTVmZYvkHZePSRB7y86isfX4YJ0';
const GID = '1871937924'; // Specific tab ID

// CSV Export URL
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${GID}`;

export const fetchMaifipData = async (): Promise<MaifipRecord[]> => {
  return new Promise((resolve, reject) => {
    // @ts-ignore - PapaParse is loaded via CDN in index.html
    if (typeof Papa === 'undefined') {
      reject(new Error('PapaParse not loaded'));
      return;
    }

    // @ts-ignore
    Papa.parse(CSV_URL, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results: any) => {
        try {
          const parsedData: MaifipRecord[] = results.data.map((row: any, index: number) => {
            // Mapping Logic - using exact headers from the sheet for accuracy
            const dateStr = row['DATE DISCHARGED'] || '';
            const dateObj = parseDate(dateStr);
            
            // Clean amount string (remove currency symbols, commas)
            // This now correctly targets the "AMOUNT/SUBSIDY DOH MAIFIP" column.
            const amountStr = row['AMOUNT/SUBSIDY DOH MAIFIP'] || '0';
            const amount = parseFloat(amountStr.toString().replace(/[₱,]/g, '')) || 0;

            return {
              id: `row-${index}`,
              dateDischarged: dateObj,
              year: dateObj ? dateObj.getFullYear() : 0,
              month: dateObj ? dateObj.toLocaleString('default', { month: 'short' }) : 'Unknown',
              approvedBy: row['APPROVED BY'] || 'Unspecified',
              amount: amount, // This field is explicitly from 'AMOUNT/SUBSIDY DOH MAIFIP' column
              classification: row['CLASSIFICATION'] || 'Unclassified',
              batchNo: row['BATCH NO.'] || 'N/A',
              patientName: row["PATIENT'S NAME"] || `Patient ${index + 1}`
            };
          }).filter((r: MaifipRecord) => r.amount > 0 || r.dateDischarged !== null); // Basic cleanup
          
          resolve(parsedData);
        } catch (e) {
          reject(e);
        }
      },
      error: (err: any) => {
        reject(err);
      }
    });
  });
};

const parseDate = (dateString: string): Date | null => {
  if (!dateString) return null;

  // Handles 'M/D/YYYY' format from Google Sheets
  const parts = dateString.trim().split('/');
  if (parts.length === 3) {
    const year = parseInt(parts[2], 10);
    const month = parseInt(parts[0], 10) - 1; // Month is 0-indexed
    const day = parseInt(parts[1], 10);
    
    // Basic validation
    if (year > 2000 && month >= 0 && month < 12 && day > 0 && day <= 31) {
       const d = new Date(year, month, day);
       if (!isNaN(d.getTime())) return d;
    }
  }
  
  // Fallback for other potential formats
  const d = new Date(dateString);
  if (!isNaN(d.getTime())) return d;
  
  return null;
};