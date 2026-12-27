# Invoice Generator & Management System

A modern, responsive invoice generation and management platform designed to help freelancers, creative agencies, startups, and businesses create professional invoices, manage clients, track payments, and monitor their finances.

The platform provides an intuitive dashboard, customizable invoice templates, automated calculations, and PDF generation to simplify business invoicing.

## Overview

The Invoice Generator is designed to make invoice management simple, efficient, and professional. Users can create branded invoices, manage client information, record payments, monitor outstanding balances, and download invoices in PDF format.

The application combines a clean SaaS-style interface with reliable backend functionality powered by Supabase.

## Features

### Dashboard
- Overview of total invoices generated.
- Total revenue invoiced.
- Payments received.
- Outstanding balances.
- Overdue invoice tracking.
- Recent invoice activity.
- Invoice status visualization.

### Invoice Management
- Create and edit invoices.
- Automatically generate unique invoice numbers.
- Add multiple products or services.
- Automatic subtotal and total calculations.
- Apply discounts and taxes.
- Support multiple currencies.
- Track invoice payment status.
- Duplicate and delete invoices.
- Search, filter, and sort invoices.

### Invoice Customization
- Upload business logos.
- Customize invoice brand colors.
- Multiple professional invoice templates.
- Add business and client information.
- Include payment instructions.
- Add custom notes and terms and conditions.
- Live invoice preview.

### PDF Generation
- Download invoices as PDF files.
- Print invoices.
- Professional A4 invoice formatting.
- Consistent PDF output.

### Client Management
- Add, edit, and manage clients.
- Store client contact information.
- View client invoice history.
- Track client payment balances.
- Reuse saved client information.

### Payment Tracking
- Record payments manually.
- Support partial payments.
- Track payment methods.
- Store transaction references.
- Automatically calculate outstanding balances.

### Business Settings
- Manage business information.
- Configure default currency.
- Set payment terms.
- Configure tax settings.
- Customize invoice numbering.
- Set default invoice notes and payment instructions.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| Tailwind CSS | UI styling |
| Supabase | Backend and database |
| PostgreSQL | Database management |
| Supabase Auth | User authentication |
| Supabase Storage | Business logo storage |
| jsPDF / React-PDF | PDF generation |
| Lucide React | Icons |

## Project Structure

```text
invoice-generator/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── context/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

*The structure may evolve as development progresses.*

## Getting Started

Follow these instructions to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Isaac-mutuma/invoice-generator.git
```

### 2. Navigate to the Project Directory

```bash
cd invoice-generator
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

Add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Use your actual Supabase project URL and publishable key.

Never expose your Supabase secret or service-role key in frontend environment variables.

### 5. Run the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## Supabase Configuration

The application uses Supabase for backend services.

To configure the backend:

1. Create a project on [Supabase](https://supabase.com/).
2. Retrieve your project URL and publishable key.
3. Add the credentials to your `.env` file.
4. Create the required database tables.
5. Configure Row Level Security (RLS) policies.
6. Configure Supabase Authentication.
7. Set up Supabase Storage for business logos.

### Database Tables

The planned database structure includes:

- `profiles` – User profile information.
- `businesses` – Business profiles and configurations.
- `clients` – Client information.
- `invoices` – Invoice records.
- `invoice_items` – Individual invoice line items.
- `payments` – Payment records.
- `invoice_templates` – Invoice customization settings.

## Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build production application
npm run preview   # Preview production build
```

## Invoice Statuses

The application supports the following invoice statuses:

| Status | Description |
|---|---|
| Draft | Invoice created but not sent |
| Sent | Invoice issued to the client |
| Partially Paid | Partial payment received |
| Paid | Invoice fully paid |
| Overdue | Payment deadline has passed |
| Cancelled | Invoice cancelled |

## Security

Security is an important part of the application.

- Supabase Authentication for user accounts.
- Row Level Security for database protection.
- Secure storage for business logos.
- Environment variables for application configuration.
- User-specific access to business records and invoices.
- Input validation and error handling.

## Future Improvements

Planned enhancements include:

- Quotation generation and conversion to invoices.
- Automatic receipt generation.
- M-Pesa payment integration.
- Email invoice delivery.
- Recurring invoices.
- Expense management.
- Financial reporting and analytics.
- Multi-business account management.
- Customer payment portal.

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

## Author

**Isaac Mutuma**

- GitHub: [Isaac-mutuma](https://github.com/Isaac-mutuma)
- LinkedIn: [Isaac Mutuma](https://www.linkedin.com/in/isaacmutuma/)

## License

This project is currently developed for learning and practical business use. Licensing terms can be added as the project evolves.

---

*Built to simplify invoicing, improve payment tracking, and make business financial management more efficient.*
