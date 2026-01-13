# Deployment Guide - WA Police License Verification

## Deployment Options

### Option 1: Vercel (Recommended - Easiest)

**Pros:**
- Free tier available
- Automatic HTTPS
- Global CDN
- Zero configuration for Next.js
- Automatic deployments from Git

**Cons:**
- Need external database (Vercel doesn't host PostgreSQL)
- Serverless functions have execution time limits

#### Steps:

1. **Prepare Database**
   - Use a managed PostgreSQL service:
     - **Neon** (https://neon.tech) - Free tier, serverless PostgreSQL
     - **Supabase** (https://supabase.com) - Free tier, includes auth
     - **Railway** (https://railway.app) - Easy PostgreSQL hosting
     - **AWS RDS** - Production-grade, paid

2. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/wa-police-verification.git
   git push -u origin main
   ```

3. **Deploy to Vercel**
   - Visit https://vercel.com
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your repository
   - Configure environment variables:
     ```
     DATABASE_URL=postgresql://user:pass@host:5432/dbname
     DB_HOST=your-db-host
     DB_PORT=5432
     DB_NAME=wa_police_licenses
     DB_USER=your-user
     DB_PASSWORD=your-password
     JWT_SECRET=random-secret-string
     NODE_ENV=production
     ```
   - Click "Deploy"

4. **Set Up Automated Updates**
   - Use Vercel Cron Jobs (Beta) or
   - Use GitHub Actions with scheduled workflows

**Vercel Deployment URL:** `https://your-project.vercel.app`

---

### Option 2: Railway (Easiest Full-Stack)

**Pros:**
- Includes PostgreSQL hosting
- Simple deployment
- Free tier available
- Automatic HTTPS

**Cons:**
- Smaller free tier than Vercel
- Less global CDN coverage

#### Steps:

1. **Sign Up**
   - Visit https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your repository

3. **Add PostgreSQL**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway automatically creates database

4. **Configure Environment Variables**
   - Railway auto-populates `DATABASE_URL`
   - Add remaining variables:
     ```
     JWT_SECRET=random-secret-string
     NODE_ENV=production
     PORT=3000
     ```

5. **Deploy**
   - Railway automatically builds and deploys
   - Get your public URL

---

### Option 3: AWS (Production-Grade)

**Pros:**
- Full control
- Scalable
- Professional infrastructure
- Can handle high traffic

**Cons:**
- More complex setup
- Requires AWS knowledge
- Costs money (but can be optimized)

#### Architecture:

```
Internet → CloudFront (CDN)
         → ALB (Load Balancer)
         → ECS/Fargate (Containers)
         → RDS PostgreSQL
```

#### Steps:

1. **Set Up RDS PostgreSQL**
   ```bash
   # Using AWS CLI
   aws rds create-db-instance \
     --db-instance-identifier wa-police-db \
     --db-instance-class db.t3.micro \
     --engine postgres \
     --master-username admin \
     --master-user-password YourPassword123 \
     --allocated-storage 20
   ```

2. **Build Docker Image**
   ```dockerfile
   # Dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   RUN npm run build
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

3. **Push to ECR**
   ```bash
   aws ecr create-repository --repository-name wa-police-app
   docker build -t wa-police-app .
   docker tag wa-police-app:latest YOUR_ECR_URI:latest
   docker push YOUR_ECR_URI:latest
   ```

4. **Deploy to ECS/Fargate**
   - Create ECS cluster
   - Create task definition
   - Create service
   - Configure environment variables

5. **Set Up CloudFront**
   - Create distribution
   - Point to ALB
   - Configure SSL certificate

**Estimated AWS Cost:** $20-50/month for small traffic

---

### Option 4: DigitalOcean App Platform

**Pros:**
- Simple deployment
- Includes database
- Predictable pricing
- Good documentation

**Cons:**
- Less free tier than others
- Smaller global presence

#### Steps:

1. **Create App**
   - Visit https://cloud.digitalocean.com/apps
   - Click "Create App"
   - Connect GitHub repository

2. **Add Database**
   - Add PostgreSQL component
   - Choose plan (starts at $7/month)

3. **Configure Environment**
   - Add environment variables
   - DigitalOcean auto-populates `DATABASE_URL`

4. **Deploy**
   - Click "Deploy"
   - Get your app URL

**Cost:** Starts at $5/month (app) + $7/month (database) = $12/month

---

## Database Setup for Production

### Using Neon (Recommended for Vercel)

1. **Create Account**
   - Visit https://neon.tech
   - Sign up (free tier available)

2. **Create Project**
   - Click "New Project"
   - Name: "wa-police-licenses"
   - Region: Choose closest to your users

3. **Get Connection String**
   ```
   postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb
   ```

4. **Run Migrations**
   ```bash
   # Set DATABASE_URL locally
   export DATABASE_URL="your-neon-connection-string"
   
   # Run migration
   npm run db:migrate
   ```

5. **Upload Initial Data**
   ```bash
   npm run parse-pdfs
   ```

---

## Environment Variables for Production

```env
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname
DB_HOST=your-production-host
DB_PORT=5432
DB_NAME=wa_police_licenses
DB_USER=your-user
DB_PASSWORD=strong-password-here

# Application
NODE_ENV=production
PORT=3000
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Security
JWT_SECRET=use-strong-random-string-here-min-32-chars

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# WA Police
WA_POLICE_BASE_URL=https://www.police.wa.gov.au/Your-Safety/Security-and-Related-Activities/Security-Licensing

# Optional: Monitoring
SENTRY_DSN=your-sentry-dsn-if-using
LOG_LEVEL=info
```

---

## Automated Data Updates in Production

### Option 1: GitHub Actions (Works with Vercel/Railway)

Create `.github/workflows/update-data.yml`:

```yaml
name: Update License Data

on:
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM UTC
  workflow_dispatch:  # Manual trigger

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Update data
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
        run: npm run update-data
```

### Option 2: Vercel Cron Jobs

Create `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/update-data",
      "schedule": "0 2 * * *"
    }
  ]
}
```

Create `src/app/api/cron/update-data/route.ts`:

```typescript
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Run update logic
  // ... (implement update logic)

  return NextResponse.json({ success: true });
}
```

### Option 3: AWS EventBridge + Lambda

For AWS deployments, use EventBridge to trigger Lambda function daily.

---

## Custom Domain Setup

### Vercel

1. **Add Domain**
   - Go to Project Settings → Domains
   - Add your domain: `licenses.yourdomain.com`

2. **Configure DNS**
   - Add CNAME record:
     ```
     licenses.yourdomain.com → cname.vercel-dns.com
     ```

3. **SSL Certificate**
   - Vercel automatically provisions SSL

### Other Platforms

Similar process:
1. Add domain in platform settings
2. Update DNS records
3. SSL auto-provisioned

---

## Performance Optimization

### 1. Database Indexing
Already included in schema:
- Full-text search indexes
- Name/license number indexes
- Optimized for <500ms queries

### 2. Caching
Add Redis for caching (optional):

```typescript
// lib/cache.ts
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export async function getCached(key: string) {
  const cached = await redis.get(key);
  return cached ? JSON.parse(cached) : null;
}

export async function setCache(key: string, value: any, ttl = 3600) {
  await redis.setex(key, ttl, JSON.stringify(value));
}
```

### 3. CDN Configuration
- Static assets automatically cached
- API responses can be cached with headers

---

## Monitoring & Logging

### Recommended Tools:

1. **Sentry** - Error tracking
   ```bash
   npm install @sentry/nextjs
   ```

2. **Vercel Analytics** - Built-in for Vercel

3. **PostgreSQL Monitoring**
   - Use built-in monitoring from Neon/Supabase
   - Or set up Datadog/New Relic

### Health Check Endpoint

Create `src/app/api/health/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    await query('SELECT 1');
    return NextResponse.json({ 
      status: 'healthy',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({ 
      status: 'unhealthy',
      error: 'Database connection failed'
    }, { status: 503 });
  }
}
```

---

## Security Checklist for Production

- [ ] Environment variables secured (not in code)
- [ ] Database uses strong password
- [ ] Database not publicly accessible (use VPC)
- [ ] HTTPS enabled (SSL certificate)
- [ ] Rate limiting configured
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection enabled
- [ ] CORS properly configured
- [ ] Security headers set (Helmet.js)
- [ ] Regular dependency updates
- [ ] Error messages don't leak sensitive info
- [ ] Logging doesn't include PII
- [ ] Backup strategy in place

---

## Backup Strategy

### Database Backups

**Automated (Recommended):**
- Neon: Automatic backups included
- Supabase: Automatic backups included
- AWS RDS: Enable automated backups

**Manual:**
```bash
# Backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restore
psql $DATABASE_URL < backup_20260113.sql
```

---

## Cost Estimates

### Free Tier (Development/Low Traffic)
- **Vercel** + **Neon**: $0/month
- Limitations: 100GB bandwidth, 512MB database

### Small Production (< 10k searches/day)
- **Vercel Pro** + **Neon Scale**: $20-30/month
- **Railway**: $20-30/month
- **DigitalOcean**: $12-25/month

### Medium Production (< 100k searches/day)
- **AWS**: $50-150/month
- Includes: ECS, RDS, CloudFront, ALB

### Large Production (> 100k searches/day)
- **AWS**: $200-500/month
- Includes: Auto-scaling, multi-AZ, enhanced monitoring

---

## Launch Checklist

- [ ] Code tested locally
- [ ] Database migrated
- [ ] Initial data loaded
- [ ] Environment variables configured
- [ ] Domain configured (if custom)
- [ ] SSL certificate active
- [ ] Monitoring set up
- [ ] Automated updates configured
- [ ] Backup strategy implemented
- [ ] Error tracking enabled
- [ ] Performance tested
- [ ] Security review completed
- [ ] Documentation updated
- [ ] WA Police notified (if applicable)

---

**Recommended for Your Use Case:**

Given this is a free service for WA Police, I recommend:

1. **Start with:** Vercel (free) + Neon (free)
2. **Upgrade to:** Vercel Pro + Neon Scale when traffic grows
3. **Long-term:** Consider AWS if WA Police wants to host internally

This gives you zero cost to start, easy scaling, and professional infrastructure.
