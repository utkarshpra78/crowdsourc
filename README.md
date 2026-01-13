# Crowdsourced Review Platform

A full-stack web application for reviewing and rating local businesses. Built with React, Node.js, Express, and MongoDB.

## Features

- **User Authentication**: Register, login, and manage user accounts
- **Business Management**: Browse, search, and filter businesses by category and location
- **Review System**: Submit detailed reviews with ratings for quality, service, and value
- **Photo Uploads**: Add photos to reviews (up to 5 per review)
- **Admin Dashboard**: Approve or reject reviews before publication
- **Rating Aggregation**: Automatic calculation of average ratings for businesses

## Tech Stack

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer

## Installation

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**:
   - Create a `.env` file in the `server` directory with:
     ```
     MONGODB_URI=mongodb://localhost:27017/crowdsource
     JWT_SECRET=your-secret-key-change-this-in-production
     PORT=5000
     ADMIN_EMAIL=admin@gmail.com
     ADMIN_PASSWORD=123@456
     ```
   - **Important**: Change `ADMIN_EMAIL` and `ADMIN_PASSWORD` in production!
   - Anyone logging in with these credentials will automatically have admin access

3. **Start MongoDB**:
   Make sure MongoDB is running on your system.

4. **Seed the database with dummy data** (optional):
   ```bash
   cd server
   npm run seed
   ```
   This will populate the database with 15 sample businesses across different categories.

5. **Run the application**:
   ```bash
   npm run dev
   ```
   This will start both the backend server (port 5000) and frontend (port 3000).

   Or run them separately:
   ```bash
   # Backend only
   npm run server

   # Frontend only
   npm run client
   ```

## Project Structure

```
crowdsource/
├── server/
│   ├── models/          # MongoDB models (User, Business, Review)
│   ├── routes/          # API routes (auth, businesses, reviews, admin)
│   ├── middleware/      # Authentication middleware
│   ├── uploads/         # Uploaded photos (created automatically)
│   └── index.js         # Express server entry point
├── client/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context (AuthContext)
│   │   └── App.js       # Main app component
│   └── public/
└── package.json         # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Businesses
- `GET /api/businesses` - Get all businesses (with filters)
- `GET /api/businesses/:id` - Get single business with reviews
- `POST /api/businesses` - Create business (authenticated)
- `PUT /api/businesses/:id` - Update business

### Reviews
- `GET /api/reviews` - Get all reviews
- `GET /api/reviews/business/:businessId` - Get reviews for a business
- `POST /api/reviews` - Submit review (authenticated, multipart/form-data)
- `GET /api/reviews/my-reviews` - Get user's reviews

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/reviews/pending` - Get pending reviews
- `PUT /api/admin/reviews/:id/approve` - Approve review
- `PUT /api/admin/reviews/:id/reject` - Reject review
- `GET /api/admin/businesses` - Get all businesses
- `DELETE /api/admin/businesses/:id` - Delete business

## Usage

1. **Register/Login**: Create an account or login to start reviewing
2. **Browse Businesses**: Use the search and filter options to find businesses
3. **Submit Reviews**: Click on a business and write a review with ratings and photos
4. **Admin Functions**: Admin users can approve/reject reviews from the admin dashboard

## Creating an Admin User

To create an admin user, you can either:
1. Manually update the user document in MongoDB:
   ```javascript
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```
2. Or modify the registration route to allow admin creation (for development only)

## Notes

- Reviews require admin approval before being published
- Users can only submit one review per business
- Photo uploads are limited to 5 images per review (max 5MB each)
- Business ratings are automatically calculated from approved reviews
