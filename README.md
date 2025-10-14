# 🚀 SaaS Starter - Modern Next.js Template

A **modern, designer-quality** Next.js SaaS Starter with TypeScript, Tailwind CSS, authentication, and premium UI components. Built for developers who want to ship faster with production-ready code.

![SaaS Starter](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-5.7-2D3748?style=for-the-badge&logo=prisma)

## ✨ Modern UI Features

### 🎨 **Design System**

- **Modern Design Tokens**: Custom shadows, gradients, and animations
- **Two-Font System**: Poppins for headings, Inter for body text
- **Glass Morphism**: Backdrop blur effects and transparency
- **Gradient Text**: Animated gradient text effects
- **Smooth Animations**: Fade-in, slide-in, scale, and float animations

### 🎭 **Premium Components**

- **Enhanced Buttons**: Gradient variants, shimmer effects, hover animations
- **Modern Cards**: Hover effects, shadow transitions, glass morphism
- **Interactive Forms**: Real-time validation, focus states, loading animations
- **Animated Navigation**: Underline effects, scale transforms
- **Responsive Design**: Mobile-first approach with smooth breakpoints

### 🌟 **Visual Enhancements**

- **Hero Section**: Animated background elements, gradient overlays
- **Feature Cards**: Hover animations, icon rotations, overlay effects
- **Pricing Table**: Gradient pricing, popular badges, enhanced CTAs
- **Testimonials**: Quote styling, avatar rings, star animations
- **Dashboard**: Modern widgets, gradient stats, interactive charts

## 🛠️ Tech Stack

### **Frontend**

- **Next.js 14** - App Router, Server Components, Streaming
- **TypeScript** - Type safety and developer experience
- **Tailwind CSS** - Utility-first CSS with custom design tokens
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful, customizable icons

### **Backend & Database**

- **Prisma** - Type-safe database ORM
- **SQLite** - Lightweight database (easily switchable to PostgreSQL)
- **NextAuth.js** - Authentication with JWT and OAuth
- **React Query** - Server state management and caching

### **Development & Testing**

- **Jest** - Unit testing framework
- **React Testing Library** - Component testing utilities
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **Docker** - Containerization for development and production

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm 8+

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/saas-starter.git
   cd saas-starter
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up Google OAuth (Required for subdomain support)**

   Go to [Google Cloud Console](https://console.cloud.google.com/):

   a. Create a new project or select existing one
   b. Enable Google+ API
   c. Create OAuth 2.0 credentials
   d. Add these **Authorized redirect URIs**:
   - `http://localhost:3000` (main domain)
   - `http://*.localhost:3000` (subdomain wildcard for development)
   - `https://yourapp.com` (production main domain)
   - `https://*.yourapp.com` (production subdomain wildcard)

4. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your configuration:

   ```env
   # Database
   DATABASE_URL="file:./dev.db"

   # NextAuth.js
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key"

   # OAuth Providers (Optional)
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   GITHUB_CLIENT_ID="your-github-client-id"
   GITHUB_CLIENT_SECRET="your-github-client-secret"

   # App Configuration
   APP_DOMAIN="yourapp.com"  # Main domain for subdomain redirection
   APP_DOMAIN_DEV="localhost:3000"  # Development domain
   ```

   **Important for Subdomain Support**: In Google Cloud Console, add these redirect URIs:
   - `http://localhost:3000` (main domain)
   - `http://*.localhost:3000` (subdomain wildcard for development)
   - `https://yourapp.com` (production main domain)
   - `https://*.yourapp.com` (production subdomain wildcard)

5. **Set up the database**

   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

   **Available Seed Commands:**

   ```bash
   # Development seed (creates test users and demo data)
   npm run db:seed

   # Production seed (creates realistic demo tenants and users)
   npm run db:seed-production

   # Auth-specific seed (creates authentication test data)
   npm run db:seed-auth

   # Plans seed (creates subscription plans)
   npm run db:seed-plans

   # Create a test user
   npm run db:create-test-user
   ```

   **Super Admin Access:**

   After running the seed, you'll have access to these accounts:

   **Development Seed (`npm run db:seed`):**
   - **Super Admin**: `superadmin@example.com` / `password123`
   - **Admin User**: `admin@example.com` / `password123`
   - **Regular User**: `test@example.com` / `password123`

   **Production Seed (`npm run db:seed-production`):**
   - **Super Admin**: `admin@yourapp.com` / `admin123`
   - **Demo Tenants**: Multiple demo organizations with users

   **Super Admin Features:**
   - Full system access across all tenants
   - User management and role assignment
   - Tenant creation and management
   - System-wide audit logs
   - Billing and subscription management

6. **Start the development server**

   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
saas-starter/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   ├── admin/                    # Admin dashboard
│   ├── dashboard/                # User dashboard
│   ├── api/                      # API routes
│   └── globals.css               # Global styles
├── components/                   # Reusable components
│   ├── common/                   # Base components
│   ├── layout/                   # Layout components
│   └── sections/                 # Page sections
├── hooks/                        # Custom React hooks
├── lib/                          # Utility functions
├── prisma/                       # Database schema
├── public/                       # Static assets
└── styles/                       # Additional styles
```

## 🎨 Design System

### **Color Palette**

- **Primary**: Dynamic color system with 8 predefined schemes
- **Semantic Colors**: Success, warning, error, info states
- **Neutral Colors**: Background, foreground, muted variations
- **Dark Mode**: Automatic theme switching with system preference

### **Typography**

- **Headings**: Poppins font family (300-800 weights)
- **Body Text**: Inter font family (optimized for readability)
- **Responsive Scale**: Fluid typography with clamp() functions
- **Text Balance**: Automatic text wrapping for better layout

### **Animations**

- **Fade In**: Smooth opacity transitions
- **Slide In**: Directional slide animations
- **Scale**: Transform scale effects
- **Float**: Gentle floating animations
- **Gradient**: Animated gradient backgrounds
- **Shimmer**: Loading shimmer effects

## 🔧 Customization

### **Theme Colors**

The app includes a dynamic color system with 8 predefined color schemes:

- Blue (default)
- Green
- Purple
- Orange
- Red
- Pink
- Indigo
- Teal

Visit `/color-customization` to see the color picker in action.

### **Adding New Components**

1. Create your component in `components/common/`
2. Follow the existing patterns for variants and styling
3. Add TypeScript interfaces for props
4. Include hover effects and animations
5. Test with both light and dark themes

### **Database Schema**

The Prisma schema includes models for:

- **Users**: Authentication and profile data
- **Files**: File management system
- **Audit Logs**: Activity tracking
- **Notifications**: User notifications
- **Settings**: System configuration
- **API Keys**: External integrations

## 📊 Features

### **Authentication & Authorization**

- ✅ **JWT-based authentication** with access and refresh tokens
- ✅ **Email/password authentication** with secure password hashing
- ✅ **Google OAuth integration** (easily extensible for other providers)
- ✅ **Password reset functionality** with secure token generation
- ✅ **Session management** with automatic token refresh
- ✅ **Role-based access control (RBAC)** with dynamic role assignment
- ✅ **Permission-based access control** with fine-grained permissions
- ✅ **Resource-based permissions** (user, role, permission, project, etc.)
- ✅ **Action-based permissions** (create, read, update, delete, manage)
- ✅ **Conditional permissions** with custom logic support
- ✅ **Multi-tenant support** with project and organization isolation

### **User Management**

- ✅ **Dynamic user management** with project-specific configurations
- ✅ **Bulk user operations** (activate, deactivate, delete)
- ✅ **User role assignment** with expiration dates
- ✅ **Direct permission assignment** for specific users
- ✅ **User activity tracking** and audit logs
- ✅ **Project templates** for quick setup
- ✅ **Organization management** within projects

### **File Management**

- ✅ File upload system
- ✅ File type validation
- ✅ Storage management
- ✅ Public/private files
- ✅ File analytics

### **Admin Features**

- ✅ User management
- ✅ File management
- ✅ System settings
- ✅ Audit logs
- ✅ Notification system

### **UI/UX Features**

- ✅ Responsive design
- ✅ Dark/light mode
- ✅ Color customization
- ✅ Smooth animations
- ✅ Loading states
- ✅ Error handling
- ✅ Accessibility (WCAG 2.1)

## 🧪 Testing

### **Run Tests**

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Type checking
npm run type-check

# Linting
npm run lint
```

### **Test Structure**

- **Component Tests**: Button, Card, Modal components
- **API Tests**: Authentication and user endpoints
- **Integration Tests**: Full user flows
- **Accessibility Tests**: WCAG compliance

## 🗄️ Database Management

### **Available Commands**

```bash
# Database setup
npm run db:generate    # Generate Prisma client
npm run db:push        # Push schema to database
npm run db:migrate     # Run database migrations
npm run db:studio      # Open Prisma Studio

# Seeding commands
npm run db:seed                    # Development seed
npm run db:seed-production         # Production seed
npm run db:seed-auth              # Auth-specific seed
npm run db:seed-plans             # Subscription plans seed
npm run db:create-test-user       # Create a test user

# Database utilities
npm run db:reset                  # Reset database (development only)
npm run db:backup                 # Create database backup
```

### **Super Admin Setup**

The application includes a comprehensive super admin system:

**Development Environment:**

```bash
npm run db:seed
# Login with: superadmin@example.com / password123
```

**Production Environment:**

```bash
npm run db:seed-production
# Login with: admin@yourapp.com / admin123
```

**Super Admin Capabilities:**

- 🏢 **Tenant Management**: Create, update, delete tenants
- 👥 **User Management**: Manage users across all tenants
- 🔐 **Role Management**: Assign roles and permissions
- 📊 **System Analytics**: View system-wide statistics
- 📝 **Audit Logs**: Monitor all system activities
- 💳 **Billing Management**: Manage subscriptions and payments
- ⚙️ **System Configuration**: Global settings and features

## 🚀 Deployment

### **Pre-Deployment Setup**

1. **Set up production database**

   ```bash
   # For production, use PostgreSQL or MySQL
   DATABASE_URL="postgresql://user:password@localhost:5432/your_db"
   ```

2. **Run production seed**

   ```bash
   npm run db:seed-production
   ```

3. **Set environment variables**
   ```env
   NEXTAUTH_URL="https://yourapp.com"
   NEXTAUTH_SECRET="your-production-secret"
   APP_DOMAIN="yourapp.com"
   ```

### **Vercel (Recommended)**

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Run production seed after deployment
5. Deploy automatically on push

### **Docker**

```bash
# Build production image
docker build -t saas-starter .

# Run container
docker run -p 3000:3000 saas-starter
```

### **Environment Variables**

Make sure to set these in production:

- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `APP_DOMAIN` - Main domain for subdomain redirection (e.g., yourapp.com)
- OAuth provider credentials

## 📈 Performance

### **Optimizations**

- ✅ **Code Splitting**: Automatic route-based splitting
- ✅ **Image Optimization**: Next.js Image component
- ✅ **Font Optimization**: Google Fonts with display swap
- ✅ **Bundle Analysis**: Webpack bundle analyzer
- ✅ **Lazy Loading**: Dynamic imports for heavy components
- ✅ **Caching**: React Query for API caching

### **Core Web Vitals**

- ✅ **LCP**: Optimized with image loading and font display
- ✅ **FID**: Minimal JavaScript and efficient event handling
- ✅ **CLS**: Stable layouts with proper sizing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - For the amazing framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Radix UI** - For accessible component primitives
- **Vercel** - For hosting and deployment platform
- **Prisma** - For the excellent database ORM

## 📚 Documentation

Complete documentation is available in the `docs/` folder:

- 📖 **[Main Documentation](./docs/README.md)** - Overview and navigation
- 🚀 **[Setup & Installation](./docs/setup/README.md)** - Quick start and environment setup
- 💳 **[Payment System](./docs/payment-system/README.md)** - Stripe integration guide
- 🔐 **[Authentication Module](./docs/auth-module/README.md)** - Complete auth & authorization system
- ⭐ **[Features](./docs/features/README.md)** - Complete feature overview

### Quick Links

- [Quick Start Guide](./docs/setup/QUICK_START.md) - Get running in 5 minutes
- [Payment Setup](./docs/payment-system/SETUP_GUIDE.md) - Stripe integration
- [Auth Module Setup](./docs/auth-module/README.md) - Authentication & authorization
- [Usage Examples](./docs/payment-system/USAGE_EXAMPLES.md) - Code examples
- [Deployment Guide](./docs/setup/DEPLOYMENT.md) - Production deployment

## ⚡ Quick Reference

### **Essential Commands**

```bash
# Setup (first time)
npm install
npm run db:generate
npm run db:push
npm run db:seed

# Development
npm run dev                    # Start development server
npm run db:studio             # Open database browser

# Production Setup
npm run db:seed-production    # Create production data
npm run build                 # Build for production
npm start                     # Start production server

# Super Admin Access
# Development: superadmin@example.com / password123
# Production: admin@yourapp.com / admin123
```

### **Key URLs**

- **Main App**: `http://localhost:3000`
- **Admin Dashboard**: `http://localhost:3000/admin`
- **Super Admin**: `http://localhost:3000/super-admin`
- **Database Studio**: Run `npm run db:studio`

## 📞 Support

- 📧 Email: support@saas-starter.com
- 💬 Discord: [Join our community](https://discord.gg/saas-starter)
- 📖 Documentation: [Complete docs in ./docs/](./docs/README.md)
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/saas-starter/issues)

---

**Built with ❤️ by the SaaS Starter Team**

_Ready to build your next SaaS? [Get started now →](https://saas-starter.com)_
