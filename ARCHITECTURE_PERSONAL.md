# TechExactly - How I Built It

Created By: Abhishek  
When: January 2026  
Status: Working MVP - Ready to Use

---

## What I Set Out To Do

I needed to build a complete inventory management system that could handle multiple companies (tenants) at once. The main challenge was keeping each company's data completely separate while using the same database. Here's what I implemented:

---

## 1. Multi-Tenant Architecture

### The Problem
I needed multiple companies to use the same system without any data leakage. If Company A logs in, they should NEVER see Company B's products or orders.

### How I Solved It
I implemented row-level isolation using tenantId:
- Every user gets a tenantId when they register
- Their JWT token contains this tenantId
- EVERY API call filters data by tenantId before returning anything
- Products, orders, stock movements - all filtered

```javascript
// This is how I do it in every controller
const tenantId = req.user?.tenantId; // From JWT
const products = mockDB.getAllProducts(tenantId); // Only their data
```

### Why This Matters
- Company A registers → gets tenantId: "company-a-001"
- Company B registers → gets tenantId: "company-b-001"
- Company A's API call returns ONLY their products
- Company B's API call returns ONLY their products
- Completely isolated with a simple filter

---

## 2. How I Handle Roles & Permissions

I added three roles because different people need different access:

**Owner**: Can do EVERYTHING
- Create/delete products
- Manage orders
- View analytics
- Manage users

**Manager**: Can manage operations
- Create/update products
- Manage orders
- View analytics
- Can't delete or manage users

**Staff**: Basic access
- View products
- Create/update orders
- View their own actions
- Can't modify settings

I put this in the JWT token so every request carries the user's role. Then middleware checks it.

---

## 3. Product Design - How Variants Work

### The Challenge
Some products come in different versions:
- Laptop: 13-inch vs 15-inch (same product, different specs)
- Color options: Black vs White
- Different prices for each variant

### How I Solved It
I nested variants inside products. One product can have many variants:

```javascript
{
  _id: "prod-123",
  name: "Laptop Pro",
  basePrice: 1299.99,
  variants: [
    {
      variantId: "var-1",
      attributes: { size: "13-inch", ram: "8GB" },
      stock: 5,
      price: 1299.99
    },
    {
      variantId: "var-2", 
      attributes: { size: "15-inch", ram: "16GB" },
      stock: 10,
      price: 1599.99
    }
  ]
}
```

Each variant has its own stock, so I can track "13-inch in stock: 5" and "15-inch in stock: 10" separately.

---

## 4. Stock Tracking - My Approach

### What I Track
Every time stock changes, I record WHY:

- **Purchase**: We received stock from supplier
- **Sale**: Customer bought something
- **Adjustment**: We counted inventory and found a discrepancy
- **Return**: Customer returned an item
- **Damage**: Something broke

```javascript
{
  type: "sale",
  productId: "prod-123",
  variantId: "var-1",
  quantity: 2,
  reference: "order-456", // Links back to the order
  notes: "Sold to customer John",
  timestamp: "2026-01-11T10:30:00Z"
}
```

### Why This Matters
- I can see exactly what happened to stock
- Can investigate discrepancies
- Links everything back to orders or POs
- Complete audit trail

---

## 5. Order Management - How I Designed It

### Order Lifecycle
I created a workflow that handles the complete order journey:

```
pending → processing → shipped → delivered
```

An order contains:
- Customer info
- Multiple line items (products + quantities)
- Total price
- Status that changes as it progresses

When an order status changes, I can later auto-create stock movements (not done yet, but designed for it).

---

## 6. Authentication & Security

### How Users Log In
1. User registers with email + password
2. I hash the password (never store plain text!)
3. Create a JWT token that contains:
   - userId (who they are)
   - tenantId (their company)
   - role (what they can do)
   - email
   - Expiry date (7 days)

```javascript
const token = jwt.sign({
  userId: "user-123",
  tenantId: "tenant-abc",
  role: "owner",
  email: "user@company.com"
}, JWT_SECRET, { expiresIn: '7d' });
```

Every API call needs this token in the Authorization header:
```
Authorization: Bearer eyJhbGci...
```

### Why 7 Days?
- Not too short (annoying to log in again)
- Not too long (security risk if token leaks)
- Standard in industry

---

## 7. Database Design - In-Memory for Now

### Current Setup
I'm using in-memory mockDB (JavaScript objects) for now:
- Fast (no network calls)
- Perfect for testing
- Resets when server restarts

```javascript
{
  tenants: Map(),
  users: Map(),
  products: Map(),
  orders: Map(),
  stockMovements: Map()
}
```

### Why Not MongoDB Yet?
- MVP doesn't need persistence
- Can test everything without database
- Plan to migrate to MongoDB in Phase 2
- mockDB has same structure as MongoDB would

### When I Switch to MongoDB
I'll change mockDB.js to use actual MongoDB queries. All my controllers will work unchanged because they talk to mockDB, not directly to database.

---

## 8. API Design - How I Organized Endpoints

I grouped endpoints by resource:

**Products** /api/products
- GET /products - List all
- POST /products - Create new
- PUT /products/:id - Update
- DELETE /products/:id - Delete

**Orders** /api/orders
- GET /orders - List all
- POST /orders - Create new
- PUT /orders/:id - Update order status

**Stock** /api/stock
- GET /stock/movements - View history
- POST /stock/adjust - Record adjustment

**Analytics** /api/analytics
- GET /analytics - Dashboard metrics

All endpoints require authentication. All filter by tenantId automatically.

---

## 9. Frontend Architecture - React Setup

### Pages I Built
- **Login** - Email/password authentication
- **Register** - Sign up as new company
- **Dashboard** - Shows key metrics
- **Products** - Create, edit, delete products
- **Orders** - Create, view, update orders

### State Management
I used Zustand for simple global state. Each page manages its own local state with useState.

### How Frontend Talks to Backend
I created an API client that:
- Automatically adds JWT token to every request
- Points to localhost:5000
- Handles errors
- Parses JSON responses

---

## 10. Performance Considerations

### What I Did Well
- Tenant isolation at query level (efficient filtering)
- JWT tokens (no database lookup on every request)
- Separate frontend/backend (can scale independently)

### What I'll Improve in Phase 2
- Add database indexes on tenantId + other fields
- Implement caching for read-heavy operations
- Add pagination for large product lists
- Consider rate limiting
- Use aggregation pipelines for analytics

---

## 11. Security Decisions

IMPLEMENTED
- JWT tokens (stateless auth)
- Password hashing (bcryptjs)
- CORS enabled (frontend can talk to backend)
- Role-based access control framework
- TenantId isolation (no cross-tenant data access)

TO ADD LATER
- Rate limiting
- Input validation library (validator.js partially added)
- Refresh token rotation
- API key system for external integrations
- Audit logs of all user actions

---

## 12. Future Plans

### Phase 2 (Next)
- Suppliers & Purchase Order module
- MongoDB integration
- Socket.io for real-time updates
- Advanced analytics (trends, forecasts)
- Email notifications for low stock

### Phase 3
- Mobile app
- Advanced reporting & exports
- Barcode scanning
- Integration with accounting software

---

## How To Run This Locally

**Backend**:
```bash
cd backend
npm install
node src/server.js  # Runs on port 5000
```

**Frontend**:
```bash
cd frontend
npm install
npm start  # Runs on port 3000
```

Then open http://localhost:3000 and register with any email/password.

---

## Key Files You Should Know About

**Backend Core**
- backend/src/server.js - Main server file
- backend/src/controllers/ - All the business logic
- backend/src/utils/mockDB.js - Fake database (all data stored here)
- backend/src/middleware/auth.js - JWT verification

**Frontend Core**
- frontend/src/pages/ - All the pages
- frontend/src/utils/api.js - API client
- frontend/src/store/ - Global state (if using Zustand)

