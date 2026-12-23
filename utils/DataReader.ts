import fs from 'fs'
import {parse} from 'csv-parse/sync'
import * as XLSX from 'xlsx';

//Reads JSON data from a file and returns it as an array of objects.
export function getJsonData<T>(path: string) {
    // Read JSON file contents
    const fileContents = fs.readFileSync(path, 'utf-8');
    // Parse JSON string and return data
    return JSON.parse(fileContents) as T[];
}

//Reads CSV data from a file and returns it as an array of objects.
export function getCsvData<T>(path: string) {
    // Read CSV file contents
    const fileContent = fs.readFileSync(path, 'utf-8');
    // Parse CSV data using the first row as column headers
    return parse(fileContent, {columns: true,skip_empty_lines: true}) as T;
}
// Read all rows from Excel
export function getExcelData<T>(path: string, sheetName: string): T[] {
    // Read Excel workbook
    const workbook = XLSX.readFile(path);
    // Get the required worksheet
    const worksheet = workbook.Sheets[sheetName];
    // Convert worksheet data into JSON
    return XLSX.utils.sheet_to_json<T>(worksheet, {defval: ''});
}

// Read a single cell value
export function readExcelCell(path: string,sheetName: string,cellAddress: string) {
    // Read workbook and get worksheet
    const workbook = XLSX.readFile(path);
    const worksheet = workbook.Sheets[sheetName];
    // Return the cell value
    return worksheet[cellAddress].v;
}

// Write a string value into a single Excel cell
export function writeExcelCell(path: string,sheetName: string,cellAddress: string,value: string) {
    // Read workbook and get worksheet
    const workbook = XLSX.readFile(path);
    const worksheet = workbook.Sheets[sheetName];
    // Update cell with string value
    worksheet[cellAddress] = { t: 's', v: value };
    // Save updated workbook
    XLSX.writeFile(workbook, path);
}

export function getJsonRecord<T>(path: string, search?: string): T {
    const data = getJsonData<T & { search?: string }>(path);
    return (search ? data.find((item) => item.search === search) : data[0]) as T;
}



