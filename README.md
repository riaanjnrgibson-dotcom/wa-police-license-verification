# WA Police Security License Verification Application

A modern, web-based application for verifying security licenses issued by Western Australia Police Force. This free solution transforms the current PDF-based verification process into an efficient, searchable database accessible 24/7.

## 🚀 Features

- **Instant Search**: Search results in under 1 second
- **11 License Types**: Supports all WA Police security license categories
- **Mobile Responsive**: Works seamlessly on iOS, Android, and desktop
- **Real-time Data**: Automated daily updates from WA Police PDFs
- **Bulk Verification**: Upload CSV files to verify multiple licenses
- **Statistics Dashboard**: View license distribution and database metrics
- **RESTful API**: Integration-ready for third-party systems
- **100% Free**: No cost to use, no registration required

## 📋 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL with full-text search
- **PDF Processing**: pdf-parse for automated data extraction
- **Icons**: Lucide React
- **Deployment**: Vercel-ready (or any Node.js host)

## 🛠️ Installation

### Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Setup Steps

1. **Clone and Install Dependencies**
```bash
cd "WA Police"
npm install
```

2. **Configure Environment Variables**
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/wa_police_licenses
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wa_police_licenses
DB_USER=postgres
DB_PASSWORD=your_password_here
```

3. **Create Database and Run Migrations**
```bash
# Create PostgreSQL database
createdb wa_police_licenses

# Run schema migration
psql -d wa_police_licenses -f src/lib/db/schema.sql
```

4. **Download and Parse PDF Data**
```bash
# Create data directory
mkdir -p data/pdfs

# Download PDFs from WA Police website (manual step)
# Place PDFs in data/pdfs/ directory

# Parse PDFs and populate database
npm run parse-pdfs
```

5. **Start Development Server**
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
WA Police/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── search/        # License search endpoint
│   │   │   └── stats/         # Statistics endpoint
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── SearchBar.tsx      # Search interface
│   │   ├── SearchResults.tsx  # Results display
│   │   ├── Disclaimer.tsx     # Legal disclaimer
│   │   └── Statistics.tsx     # Stats dashboard
│   └── lib/                   # Utilities and services
│       ├── db/                # Database layer
│       │   ├── schema.sql     # PostgreSQL schema
│       │   └── index.ts       # Database queries
│       ├── pdfParser.ts       # PDF parsing logic
│       └── utils.ts           # Helper functions
├── scripts/                   # Automation scripts
│   ├── parsePdfs.js          # PDF processing
│   ├── updateData.js         # Daily update job
│   └── migrate.js            # Database migrations
├── data/                      # Data directory
│   └── pdfs/                 # Downloaded PDFs
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## 🔌 API Endpoints

### Search Licenses
```bash
GET /api/search?q=John+Smith&type=Security+Officer
```

**Parameters:**
- `q` (string): Search query (name or license number)
- `type` (string, optional): License type filter
- `limit` (number, optional): Results per page (default: 50, max: 100)
- `offset` (number, optional): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "full_name": "John Smith",
      "license_type": "Security Officer",
      "organization_name": "ABC Security",
      "is_active": true,
      "updated_at": "2026-01-13T12:00:00Z"
    }
  ],
  "total": 1,
  "query_time_ms": 45
}
```

### Get Statistics
```bash
GET /api/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_licenses": 15420,
    "by_type": [
      {
        "license_type": "Security Officer",
        "total_count": "8500",
        "active_count": "8500"
      }
    ],
    "last_data_update": "2026-01-13T02:00:00Z"
  }
}
```

## 🔄 Data Updates

The application includes automated scripts for daily data updates:

```bash
# Manual update
npm run update-data

# Set up cron job for daily updates at 2 AM
0 2 * * * cd /path/to/app && npm run update-data
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Manual Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📊 Database Schema

**Main Tables:**
- `licenses` - License holder information
- `data_updates` - Update history and logs
- `search_logs` - Search analytics
- `admin_users` - Admin authentication
- `api_keys` - API access management
- `system_settings` - Configuration

## 🔒 Security Features

- HTTPS/TLS encryption
- SQL injection prevention
- XSS protection
- CSRF tokens
- Rate limiting
- Input sanitization
- Security headers (Helmet.js)

## 📝 License Types Supported

1. Security Officer
2. Crowd Controller
3. Security Monitoring Officer
4. Organisation
5. Security Consultant
6. Security Installer
7. Security Agent
8. Investigator
9. Security Bodyguard
10. Crowd Control Agent
11. Inquiry Agent

## 🤝 Contributing

This is a free, open-source project. Contributions are welcome!

## ⚖️ Legal Disclaimer

This license verification tool uses publicly available data published by WA Police Force. While we strive for accuracy, this information should not be considered authoritative. Always verify licenses directly with WA Police Licensing Services for official confirmation.

## 📞 Contact

**WA Police Licensing Services:**
- Phone: 1300 171 011
- Email: securitylicensing@police.wa.gov.au
- Address: 303 Sevenoaks Street, Cannington WA 6107

## 📄 License

This project is provided free of charge for public benefit.

---

**Version:** 1.0.0  
**Last Updated:** January 13, 2026  
**Status:** Production Ready
