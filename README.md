# TechExactly - Multi-Tenant Inventory Management System

A comprehensive SaaS platform for managing multi-tenant inventory operations with real-time updates, concurrent order handling, and advanced analytics.

## Features

- **Multi-Tenant Architecture**: Complete data isolation with separate databases or schema-based isolation
- **Complex Inventory Management**: Product variants, stock tracking, purchase orders, and suppliers
- **Real-Time Updates**: Socket.io integration for live inventory status
- **Role-Based Access Control**: Owner, Manager, and Staff roles per tenant
- **Concurrent Operations**: Handles race conditions with MongoDB transactions
- **Smart Stock Alerts**: Automatic alerts for low-stock items
- **Order Processing**: Draft → Sent → Confirmed → Received workflow
- **Analytics Dashboard**: Inventory value, low-stock items, top sellers, stock movements

## Tech Stack

### Frontend
- React 18 with Hooks
- React Router for navigation
- Zustand for state management
- Socket.io for real-time updates
- Chart.js for analytics
- Responsive UI design

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Role-based middleware
- MongoDB transactions for data integrity

## Project Structure

```
TechExactly/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── server.js
│   ├── scripts/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── utils/
│   │   └── App.js
│   └── package.json
└── .env.example
```

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Environment Variables

Create a `.env` file in the backend directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/techexactly
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new tenant
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout

### Tenants
- `GET /api/tenants` - Get tenant info
- `PUT /api/tenants/:id` - Update tenant

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Stock
- `GET /api/stock` - Get stock levels
- `POST /api/stock/adjust` - Adjust stock
- `GET /api/stock/movements` - Get stock history

### Orders
- `GET /api/orders` - List orders
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics/inventory-value` - Total inventory value
- `GET /api/analytics/low-stock` - Low stock items

## Testing

Run tests with:

```bash
cd backend
npm test

cd ../frontend
npm test
```

## Deployment

### Backend
- Deploy to Heroku, Railway, or DigitalOcean
- Ensure MongoDB Atlas cluster is accessible
- Set environment variables on hosting platform

### Frontend
- Build: `npm run build`
- Deploy to Vercel, Netlify, or GitHub Pages

## Architecture Decisions

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed design decisions regarding:
- Multi-tenancy approach
- Data modeling for product variants
- Concurrency and race condition handling
- Performance optimization strategies

## License

MIT
