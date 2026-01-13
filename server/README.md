# Server Setup

## Environment Variables

Create a `.env` file in the `server` directory with the following:

```
MONGODB_URI=mongodb://localhost:27017/crowdsource
JWT_SECRET=your-secret-key-change-this-in-production
PORT=5000
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=123@456
```

**Important:** 
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` are the credentials for the admin account
- Anyone logging in with these credentials will automatically have admin access
- Change these values in production for security
- The admin account will be created automatically on first login if it doesn't exist

## Admin Features

The admin account can:
- Add multiple businesses
- Approve or reject reviews for all businesses
- View dashboard with statistics
- Manage all businesses and reviews
