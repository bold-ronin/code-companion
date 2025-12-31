import { 
  LayoutDashboard, 
  ShoppingCart, 
  FileText, 
  Users, 
  Settings,
  CreditCard,
  BarChart,
  MessageSquare,
  Image,
  Calendar
} from "lucide-react";

export interface AppTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: "dashboard" | "landing" | "ecommerce" | "saas" | "content";
  prompt: string;
  preview?: string;
}

export const appTemplates: AppTemplate[] = [
  {
    id: "admin-dashboard",
    name: "Admin Dashboard",
    description: "Analytics dashboard with charts, stats cards, and data tables",
    icon: BarChart,
    category: "dashboard",
    prompt: `Create a modern admin dashboard with:
- A header with logo, search bar, and user avatar dropdown
- Sidebar navigation with icons for Dashboard, Users, Analytics, Settings
- Main content area with:
  - 4 stat cards showing Total Users, Revenue, Orders, Growth Rate
  - A line chart showing monthly revenue
  - A recent orders table with columns: Order ID, Customer, Amount, Status, Date
- Use a dark theme with cyan/teal accent colors
- Make it fully responsive`,
  },
  {
    id: "landing-page",
    name: "SaaS Landing Page",
    description: "Modern landing page with hero, features, pricing, and CTA",
    icon: LayoutDashboard,
    category: "landing",
    prompt: `Create a modern SaaS landing page with:
- A navigation bar with logo, nav links (Features, Pricing, About), and CTA button
- Hero section with headline, subheadline, email input + CTA button, and a product screenshot
- Features section with 3-4 feature cards with icons and descriptions
- Pricing section with 3 pricing tiers (Free, Pro, Enterprise)
- Testimonials section with 3 customer quotes
- Footer with links and social icons
- Use a dark theme with gradient accents
- Make it fully responsive with smooth scroll animations`,
  },
  {
    id: "ecommerce-store",
    name: "E-commerce Store",
    description: "Product grid with cart, filters, and checkout flow",
    icon: ShoppingCart,
    category: "ecommerce",
    prompt: `Create an e-commerce product page with:
- Header with logo, search bar, cart icon with count badge, and user menu
- Sidebar with category filters and price range slider
- Product grid showing 6 products with:
  - Product image
  - Name and price
  - Rating stars
  - Add to cart button
- Shopping cart drawer that slides in from right
- Use a clean dark theme
- Make it responsive - 3 columns on desktop, 2 on tablet, 1 on mobile`,
  },
  {
    id: "blog-platform",
    name: "Blog Platform",
    description: "Blog with article cards, categories, and reading view",
    icon: FileText,
    category: "content",
    prompt: `Create a blog platform with:
- Header with logo, navigation (Home, Categories, About), and search
- Featured article hero with large image, title, excerpt, and author info
- Article grid with 6 article cards showing:
  - Thumbnail image
  - Category tag
  - Title and excerpt
  - Author avatar and name
  - Read time and date
- Sidebar with categories, popular posts, and newsletter signup
- Use a dark theme with readable typography
- Make it fully responsive`,
  },
  {
    id: "user-management",
    name: "User Management",
    description: "User list with CRUD operations, roles, and permissions",
    icon: Users,
    category: "saas",
    prompt: `Create a user management dashboard with:
- Header with breadcrumbs and "Add User" button
- Search and filter bar with role dropdown and status toggle
- Users table with columns:
  - Avatar, Name, Email
  - Role (Admin, Editor, Viewer)
  - Status (Active, Inactive)
  - Last Login date
  - Actions (Edit, Delete)
- Pagination controls
- Edit user modal with form fields
- Use a dark professional theme
- Make it responsive with horizontal scroll on mobile`,
  },
  {
    id: "settings-page",
    name: "Settings Page",
    description: "Account settings with tabs, forms, and toggles",
    icon: Settings,
    category: "saas",
    prompt: `Create a settings page with:
- Tabs for: Profile, Account, Notifications, Security, Billing
- Profile tab with:
  - Avatar upload
  - Name, email, bio fields
  - Save button
- Notifications tab with toggle switches for:
  - Email notifications
  - Push notifications
  - Marketing emails
- Security tab with:
  - Change password form
  - Two-factor authentication toggle
  - Active sessions list
- Use a clean dark theme
- Make it fully responsive`,
  },
  {
    id: "payment-checkout",
    name: "Payment Checkout",
    description: "Checkout flow with cart summary and payment form",
    icon: CreditCard,
    category: "ecommerce",
    prompt: `Create a checkout page with:
- Two column layout (cart summary left, payment form right)
- Order summary with:
  - List of items with images, names, quantities, prices
  - Subtotal, tax, shipping, total
  - Promo code input
- Payment form with:
  - Card number, expiry, CVC inputs with card icons
  - Billing address fields
  - "Pay Now" button with loading state
- Trust badges and secure payment icons
- Use a dark theme with clear visual hierarchy
- Make it responsive (stack on mobile)`,
  },
  {
    id: "chat-interface",
    name: "Chat Interface",
    description: "Real-time chat UI with conversations and messages",
    icon: MessageSquare,
    category: "saas",
    prompt: `Create a chat application interface with:
- Three column layout: contacts, chat, details
- Contacts sidebar with:
  - Search bar
  - Contact list with avatars, names, last message, time, unread count
- Main chat area with:
  - Chat header with contact info and actions
  - Messages with sent/received styling, timestamps
  - Message input with emoji picker and attachment buttons
- Details panel with:
  - Contact profile
  - Shared media grid
  - Shared files list
- Use a dark theme
- Make it responsive (hide side panels on mobile)`,
  },
  {
    id: "image-gallery",
    name: "Image Gallery",
    description: "Masonry gallery with lightbox and categories",
    icon: Image,
    category: "content",
    prompt: `Create an image gallery with:
- Header with logo and category filters (All, Nature, Architecture, People)
- Masonry grid layout with images of varying heights
- Each image card with:
  - Image with hover overlay
  - Title and author on hover
  - Like and download buttons
- Lightbox modal when clicking an image:
  - Full-size image
  - Navigation arrows
  - Image details and download button
  - Close button
- Use a dark theme
- Make it responsive (fewer columns on smaller screens)`,
  },
  {
    id: "calendar-app",
    name: "Calendar App",
    description: "Calendar with events, day/week/month views",
    icon: Calendar,
    category: "saas",
    prompt: `Create a calendar application with:
- Header with month/year, navigation arrows, and view toggles (Day, Week, Month)
- Sidebar with:
  - Mini calendar for date picking
  - Upcoming events list
  - Calendar categories with color dots
- Main calendar grid showing:
  - Month view with day cells
  - Events shown as colored pills
  - Today highlighted
- Event click opens details modal with:
  - Event title, time, description
  - Edit and delete buttons
- Add event floating action button
- Use a dark theme with colorful event categories
- Make it responsive`,
  },
];

export const templateCategories = [
  { id: "all", name: "All Templates" },
  { id: "dashboard", name: "Dashboards" },
  { id: "landing", name: "Landing Pages" },
  { id: "ecommerce", name: "E-commerce" },
  { id: "saas", name: "SaaS Apps" },
  { id: "content", name: "Content" },
] as const;
