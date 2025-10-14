# 🚀 Local Development Setup Guide

This guide will help you set up and run the Full Saas Starter project locally.

## 📋 Prerequisites

Before starting, make sure you have:

- **Node.js 18+** installed
- **npm 8+** or **yarn** installed
- **Git** installed
- **Database** (SQLite for development, PostgreSQL for production)

## 🛠️ Step-by-Step Setup

### 1. **Clone and Install Dependencies**

```bash
# Navigate to the project directory
cd "C:\Dipendra\Full Saas Starter"

# Install all dependencies
npm install

# Or if you prefer yarn
yarn install
```

### 2. **Environment Configuration**

Create a `.env.local` file in the project root:

```bash
# Copy the example environment file
cp .env.example .env.local
```

Then edit `.env.local` with your configuration:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Audit System (Retraced) - Optional for development
RETRACED_API_TOKEN="your_retraced_api_token"
RETRACED_PROJECT_ID="your_retraced_project_id"
RETRACED_ENDPOINT="https://api.retraced.io"

# Stripe - Optional for development
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email (Choose one)
# SMTP
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Resend
RESEND_API_KEY="re_..."

# Google OAuth - Optional for development
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# App Configuration
APP_DOMAIN="localhost:3000"
APP_DOMAIN_DEV="localhost:3000"
```

### 3. **Database Setup**

```bash
# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed the database with initial data
npm run db:seed
```

### 4. **Start Development Server**

```bash
# Start the development server
npm run dev

# Or with yarn
yarn dev
```

The application will be available at: **http://localhost:3000**

## 🔑 **Default Login Credentials**

After seeding the database, you can use these credentials:

### **Super Admin**

- **Email**: `superadmin@example.com`
- **Password**: `password123`

### **Admin User**

- **Email**: `admin@example.com`
- **Password**: `password123`

### **Regular User**

- **Email**: `test@example.com`
- **Password**: `password123`

## 🎯 **Available Scripts**

### **Development**

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run type-check       # Run TypeScript type checking
```

### **Database**

```bash
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed development data
npm run db:seed-production # Seed production data
npm run db:studio        # Open Prisma Studio
```

### **Testing**

```bash
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage
```

### **Code Quality**

```bash
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
npm run clean            # Clean build artifacts
```

## 🏗️ **Project Structure**

```
Full Saas Starter/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── admin/             # Admin dashboard
│   ├── dashboard/         # User dashboard
│   ├── api/               # API routes
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── common/            # Base components
│   ├── auth/              # Auth components
│   ├── stripe/            # Payment components
│   └── audit/             # Audit components
├── lib/                   # Core services and utilities
│   ├── audit/             # Audit system
│   ├── auth/              # Authentication
│   ├── stripe/            # Stripe integration
│   ├── email/             # Email services
│   └── utils.ts           # Utility functions
├── prisma/                # Database schema
├── public/                # Static assets
└── scripts/               # Database seeding scripts
```

## 🔧 **Development Tools**

### **Prisma Studio**

```bash
npm run db:studio
```

Opens a web interface to view and edit your database.

### **Database Browser**

- **SQLite**: Use any SQLite browser or VS Code extension
- **PostgreSQL**: Use pgAdmin or any PostgreSQL client

### **API Documentation**

- **Swagger UI**: Available at `http://localhost:3000/api/swagger`
- **API Routes**: All API routes are documented with Swagger

## 🚀 **Quick Start Commands**

```bash
# Complete setup in one go
npm install && npm run db:generate && npm run db:push && npm run db:seed && npm run dev
```

## 🐛 **Troubleshooting**

### **Common Issues**

1. **Port 3000 already in use**

   ```bash
   # Kill process on port 3000
   npx kill-port 3000

   # Or use a different port
   npm run dev -- -p 3001
   ```

2. **Database connection issues**

   ```bash
   # Reset database
   rm -f dev.db
   npm run db:push
   npm run db:seed
   ```

3. **Module not found errors**

   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Prisma client not generated**
   ```bash
   npm run db:generate
   ```

### **Environment Variables Issues**

- Make sure `.env.local` exists and has correct values
- Check that all required variables are set
- Restart the development server after changing environment variables

### **Database Issues**

- Ensure SQLite file permissions are correct
- Check that `DATABASE_URL` is properly set
- Run `npm run db:push` to sync schema

## 📱 **Testing the Application**

### **1. Authentication**

- Visit `http://localhost:3000/login`
- Use the provided credentials to log in
- Test different user roles and permissions

### **2. Admin Dashboard**

- Log in as super admin
- Visit `http://localhost:3000/admin`
- Test user management, audit logs, etc.

### **3. API Endpoints**

- Visit `http://localhost:3000/api/swagger`
- Test API endpoints directly
- Check authentication and authorization

### **4. Database**

- Open Prisma Studio: `npm run db:studio`
- View and edit data directly
- Test database operations

## 🎨 **Customization**

### **Themes**

- Edit `tailwind.config.js` for custom colors
- Modify `app/globals.css` for global styles
- Update component variants in `components/common/`

### **Database Schema**

- Edit `prisma/schema.prisma`
- Run `npm run db:push` to apply changes
- Update seed scripts if needed

### **API Routes**

- Add new routes in `app/api/`
- Follow existing patterns for consistency
- Update Swagger documentation

## 📚 **Next Steps**

1. **Explore the codebase** - Familiarize yourself with the structure
2. **Test all features** - Make sure everything works as expected
3. **Customize for your needs** - Modify themes, add features
4. **Set up production** - Configure for deployment
5. **Add your business logic** - Implement your specific requirements

## 🆘 **Getting Help**

- 📖 **Documentation**: Check the README.md and other docs
- 🐛 **Issues**: Create GitHub issues for bugs
- 💬 **Discord**: Join the community Discord
- 📧 **Email**: Contact support@your-org.com

---

**🎉 You're all set! Happy coding! 🚀**
