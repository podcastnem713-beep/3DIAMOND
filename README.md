# 3Diamond Mitsubishi Backend API

A professional, scalable backend system for the 3Diamond Mitsubishi automotive services website.

## 🚀 Features

### Core Functionality
- **Booking Management**: Complete appointment scheduling system
- **Contact Form Handling**: Automated contact form processing
- **Email Notifications**: Automated email responses and notifications
- **SMS Integration**: Twilio SMS notifications
- **File Upload**: Gallery and document management
- **Admin Panel**: Complete admin interface for managing bookings and contacts

### Security Features
- **JWT Authentication**: Secure user authentication
- **Rate Limiting**: Protection against abuse
- **Data Sanitization**: XSS and NoSQL injection protection
- **Input Validation**: Comprehensive request validation
- **CORS Configuration**: Secure cross-origin requests

### Professional Features
- **Logging**: Comprehensive logging with Winston
- **Error Handling**: Centralized error management
- **Database Optimization**: Indexed queries and efficient data models
- **API Documentation**: Well-documented endpoints
- **Scalable Architecture**: Modular, maintainable code structure

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Email**: Nodemailer
- **SMS**: Twilio
- **File Upload**: Multer
- **Logging**: Winston
- **Validation**: Express-validator & Joi
- **Security**: Helmet, CORS, Rate Limiting

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (v5 or higher)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd 3diamond-mitsubishi-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   Edit `.env` with your configuration values.

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Run the application**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 📁 Project Structure

```
3diamond-mitsubishi-backend/
├── config/
│   └── database.js          # Database connection
├── middleware/
│   ├── auth.js             # Authentication middleware
│   ├── errorHandler.js     # Error handling
│   └── logger.js           # Logging configuration
├── models/
│   ├── Booking.js          # Booking data model
│   ├── Contact.js          # Contact form model
│   └── User.js             # User model
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── booking.js          # Booking management
│   ├── contact.js          # Contact form handling
│   ├── gallery.js          # Gallery management
│   ├── services.js         # Service information
│   ├── admin.js            # Admin panel routes
│   └── analytics.js        # Analytics and reporting
├── services/
│   ├── emailService.js     # Email functionality
│   ├── smsService.js       # SMS functionality
│   └── uploadService.js    # File upload handling
├── uploads/                # File upload directory
├── logs/                   # Application logs
├── server.js               # Main application file
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get all bookings (admin)
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id/status` - Update booking status
- `PUT /api/bookings/:id` - Update booking details
- `DELETE /api/bookings/:id` - Cancel booking

### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get all contacts (admin)
- `GET /api/contact/:id` - Get contact by ID
- `PUT /api/contact/:id/respond` - Respond to contact
- `PUT /api/contact/:id/status` - Update contact status

### Gallery
- `GET /api/gallery` - Get gallery items
- `POST /api/gallery` - Upload gallery item (admin)
- `PUT /api/gallery/:id` - Update gallery item (admin)
- `DELETE /api/gallery/:id` - Delete gallery item (admin)

### Services
- `GET /api/services` - Get all services
- `GET /api/services/:id` - Get service by ID
- `POST /api/services` - Create service (admin)
- `PUT /api/services/:id` - Update service (admin)

### Analytics
- `GET /api/analytics/overview` - Get overview statistics
- `GET /api/analytics/bookings` - Get booking analytics
- `GET /api/analytics/contacts` - Get contact analytics

## 🔐 Environment Variables

Copy `env.example` to `.env` and configure:

```env
# Server
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/3diamond-mitsubishi

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# SMS (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
```

## 📊 Database Models

### Booking Model
- Customer information (name, email, phone)
- Vehicle details (make, model, year, VIN)
- Service information (type, description, priority)
- Appointment scheduling (date, time, status)
- Communication preferences

### Contact Model
- Contact information (name, email, phone)
- Message details (subject, message, type)
- Status tracking (new, in-progress, resolved)
- Response management
- Internal notes system

### User Model
- Authentication (email, password)
- Role-based access (admin, staff, user)
- Profile information
- Activity tracking

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Data Sanitization**: Protection against XSS and NoSQL injection
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configured for specific origins
- **Helmet Security**: Security headers and protection

## 📧 Email System

Automated email notifications for:
- Booking confirmations
- Status updates
- Contact form auto-replies
- Admin notifications
- Cancellation notices

## 📱 SMS Integration

Twilio SMS notifications for:
- Booking confirmations
- Appointment reminders
- Status updates
- Emergency notifications

## 📈 Monitoring & Logging

- **Winston Logging**: Structured logging with different levels
- **Error Tracking**: Comprehensive error logging and handling
- **Performance Monitoring**: Request/response logging
- **Health Checks**: API health monitoring endpoint

## 🚀 Deployment

### Production Setup
1. Set `NODE_ENV=production`
2. Configure production MongoDB
3. Set up SSL certificates
4. Configure reverse proxy (Nginx)
5. Set up process manager (PM2)

### Docker Deployment
```bash
# Build image
docker build -t 3diamond-api .

# Run container
docker run -d -p 5000:5000 --name 3diamond-api 3diamond-api
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linting
npm run lint
```

## 📝 API Documentation

The API follows RESTful conventions with consistent response formats:

### Success Response
```json
{
  "status": "success",
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description",
  "errors": [ ... ]
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Email: info@3diamond.com
- Phone: (+254) 702234887
- Documentation: [API Docs](http://localhost:5000/api-docs)

---

**3Diamond Mitsubishi** - Professional Automotive Services