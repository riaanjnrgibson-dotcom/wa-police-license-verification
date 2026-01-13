import pdf from 'pdf-parse';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export interface ParsedLicense {
  fullName: string;
  licenseNumber?: string;
  licenseType: string;
  organizationName?: string;
  sourcePdf: string;
}

export interface ParseResult {
  licenses: ParsedLicense[];
  errors: string[];
  parseTime: number;
}

const LICENSE_TYPES = [
  'Security Officer',
  'Crowd Controller',
  'Security Monitoring Officer',
  'Organisation',
  'Security Consultant',
  'Security Installer',
  'Security Agent',
  'Investigator',
  'Security Bodyguard',
  'Crowd Control Agent',
  'Inquiry Agent'
] as const;

export const calculateFileHash = async (filePath: string): Promise<string> => {
  const fileBuffer = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
};

export const parsePdfFile = async (
  filePath: string,
  licenseType: string
): Promise<ParseResult> => {
  const startTime = Date.now();
  const licenses: ParsedLicense[] = [];
  const errors: string[] = [];
  
  try {
    const dataBuffer = await fs.readFile(filePath);
    const pdfData = await pdf(dataBuffer);
    const text = pdfData.text;
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    if (licenseType === 'Organisation') {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        if (line.length > 3 && !line.match(/^(Page|Total|Organisation|Name)/i)) {
          licenses.push({
            fullName: line,
            licenseType: 'Organisation',
            organizationName: line,
            sourcePdf: path.basename(filePath)
          });
        }
      }
    } else {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        if (line.match(/^[A-Z][a-z]+(\s+[A-Z][a-z]+)+$/)) {
          const nameParts = line.split(/\s+/);
          if (nameParts.length >= 2 && nameParts.length <= 5) {
            licenses.push({
              fullName: line,
              licenseType,
              sourcePdf: path.basename(filePath)
            });
          }
        }
      }
    }
    
    const uniqueLicenses = Array.from(
      new Map(licenses.map(lic => [lic.fullName.toLowerCase(), lic])).values()
    );
    
    return {
      licenses: uniqueLicenses,
      errors,
      parseTime: Date.now() - startTime
    };
    
  } catch (error) {
    errors.push(`Failed to parse ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return {
      licenses: [],
      errors,
      parseTime: Date.now() - startTime
    };
  }
};

export const parseAllPdfs = async (pdfDirectory: string): Promise<ParseResult> => {
  const startTime = Date.now();
  const allLicenses: ParsedLicense[] = [];
  const allErrors: string[] = [];
  
  const pdfMappings = [
    { file: 'security_officer.pdf', type: 'Security Officer' },
    { file: 'crowd_controller.pdf', type: 'Crowd Controller' },
    { file: 'security_monitoring_officer.pdf', type: 'Security Monitoring Officer' },
    { file: 'organisations.pdf', type: 'Organisation' },
    { file: 'security_consultant.pdf', type: 'Security Consultant' },
    { file: 'security_installer.pdf', type: 'Security Installer' },
    { file: 'security_agent.pdf', type: 'Security Agent' },
    { file: 'investigator.pdf', type: 'Investigator' },
    { file: 'security_bodyguard.pdf', type: 'Security Bodyguard' },
    { file: 'crowd_control_agent.pdf', type: 'Crowd Control Agent' },
    { file: 'inquiry_agent.pdf', type: 'Inquiry Agent' }
  ];
  
  for (const mapping of pdfMappings) {
    const filePath = path.join(pdfDirectory, mapping.file);
    
    try {
      await fs.access(filePath);
      const result = await parsePdfFile(filePath, mapping.type);
      allLicenses.push(...result.licenses);
      allErrors.push(...result.errors);
    } catch (error) {
      allErrors.push(`File not found: ${mapping.file}`);
    }
  }
  
  return {
    licenses: allLicenses,
    errors: allErrors,
    parseTime: Date.now() - startTime
  };
};

export const validateLicenseData = (license: ParsedLicense): boolean => {
  if (!license.fullName || license.fullName.length < 3) {
    return false;
  }
  
  if (!LICENSE_TYPES.includes(license.licenseType as any)) {
    return false;
  }
  
  const nameParts = license.fullName.split(/\s+/);
  if (nameParts.length < 2 || nameParts.length > 5) {
    return false;
  }
  
  return true;
};

export default {
  parsePdfFile,
  parseAllPdfs,
  calculateFileHash,
  validateLicenseData
};
