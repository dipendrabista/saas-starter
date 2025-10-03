# Troubleshooting Guide

This guide helps you resolve common issues with the SaaS Starter application.

## MIME Type Errors

### Problem: "Refused to apply style because its MIME type ('text/html') is not a supported stylesheet MIME type"

This error occurs when:

1. The server is running on a different port than expected
2. Browser cache contains old references
3. Multiple development servers are running

### Solution:

1. **Clear Browser Cache**:
   - Press `Ctrl + Shift + R` (Windows/Linux) or `Cmd + Shift + R` (Mac)
   - Or open Developer Tools (F12) → Right-click refresh button → "Empty Cache and Hard Reload"

2. **Kill All Node Processes**:

   ```bash
   # Windows
   taskkill /f /im node.exe

   # macOS/Linux
   pkill -f node
   ```

3. **Restart Development Server**:

   ```bash
   npm run dev
   ```

4. **Check Server Port**:
   - Make sure server is running on `http://localhost:3000`
   - If it's on a different port, update your browser URL

## Google OAuth Issues

### Problem: "redirect_uri_mismatch"

1. **Check Current URL**: Look at your browser address bar
2. **Add to Google Console**: Go to Google Cloud Console → APIs & Services → Credentials
3. **Edit OAuth Client**: Add these redirect URIs:
   - `http://localhost:3000`
   - `http://localhost:3001`
   - `http://localhost:3002`
4. **Save and wait** 2-3 minutes for changes to propagate

### Problem: "Client ID not found"

1. Check `.env.local` file exists
2. Verify environment variables:
   ```env
   NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-client-id"
   GOOGLE_CLIENT_SECRET="your-client-secret"
   ```
3. Restart development server after adding environment variables

## Database Issues

### Problem: "PrismaClientValidationError"

1. **Regenerate Prisma Client**:

   ```bash
   npm run db:generate
   ```

2. **Reset Database**:
   ```bash
   npm run db:push
   npm run db:seed
   ```

### Problem: "Database connection failed"

1. Check `DATABASE_URL` in `.env.local`
2. Ensure database server is running
3. Verify connection string format

## Build Issues

### Problem: "Module not found"

1. **Clear Next.js Cache**:

   ```bash
   rm -rf .next
   npm run dev
   ```

2. **Reinstall Dependencies**:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### Problem: "TypeScript errors"

1. **Run Type Check**:

   ```bash
   npm run type-check
   ```

2. **Fix Type Issues**: Update type definitions or add proper types

## Performance Issues

### Problem: "Slow loading"

1. **Check Bundle Size**:

   ```bash
   npm run build
   ```

2. **Enable Bundle Analyzer**:

   ```bash
   ANALYZE=true npm run build
   ```

3. **Optimize Images**: Use Next.js Image component
4. **Enable Compression**: Check `next.config.js` for compression settings

## Environment Issues

### Problem: "Environment variables not loading"

1. **Check File Location**: Ensure `.env.local` is in project root
2. **Restart Server**: Environment variables require server restart
3. **Check Variable Names**: Use `NEXT_PUBLIC_` prefix for client-side variables

### Problem: "Port already in use"

1. **Find Process Using Port**:

   ```bash
   # Windows
   netstat -ano | findstr :3000

   # macOS/Linux
   lsof -i :3000
   ```

2. **Kill Process**:

   ```bash
   # Windows
   taskkill /PID <process_id> /F

   # macOS/Linux
   kill -9 <process_id>
   ```

## Common Commands

### Development

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript check
```

### Database

```bash
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database with sample data
```

### Testing

```bash
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage
```

## Getting Help

If you're still experiencing issues:

1. **Check Console Logs**: Open browser Developer Tools (F12) → Console
2. **Check Server Logs**: Look at terminal where `npm run dev` is running
3. **Check Network Tab**: Look for failed requests in Developer Tools
4. **Search Issues**: Check if others have similar problems
5. **Create Issue**: Provide detailed error messages and steps to reproduce

## Quick Fixes

### Reset Everything

```bash
# Kill all processes
taskkill /f /im node.exe  # Windows
pkill -f node            # macOS/Linux

# Clear caches
rm -rf .next node_modules package-lock.json

# Reinstall and restart
npm install
npm run dev
```

### Clear Browser Data

1. Open Developer Tools (F12)
2. Right-click refresh button
3. Select "Empty Cache and Hard Reload"
4. Or go to Settings → Privacy → Clear browsing data
