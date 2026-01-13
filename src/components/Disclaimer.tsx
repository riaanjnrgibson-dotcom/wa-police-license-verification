import { AlertCircle } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8 rounded-r-lg">
      <div className="flex items-start">
        <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div className="ml-3">
          <h3 className="text-sm font-semibold text-yellow-800 mb-1">Important Disclaimer</h3>
          <p className="text-sm text-yellow-700">
            This license verification tool uses publicly available data published by WA Police Force. 
            While we strive for accuracy, this information should not be considered authoritative. 
            Always verify licenses directly with{' '}
            <a 
              href="https://www.police.wa.gov.au/Your-Safety/Security-and-Related-Activities/Security-Licensing"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline hover:text-yellow-900"
            >
              WA Police Licensing Services
            </a>
            {' '}for official confirmation. License status can change at any time.
          </p>
        </div>
      </div>
    </div>
  );
}
