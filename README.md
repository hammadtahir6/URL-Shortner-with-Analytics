# URL Shortener with Analytics

A full-featured URL shortener application with advanced analytics, custom slugs, QR code generation, and click tracking. Built with the MERN stack (MongoDB, Express.js, React, Node.js), JWT authentication, and Recharts for data visualization.

## 🚀 Features

- **URL Shortening**: Create short URLs with auto-generated or custom slugs
- **Custom Slugs**: Choose your own memorable short URLs
- **Click Tracking**: Track every click with detailed analytics
- **Advanced Analytics**: 
  - Clicks over time (line charts)
  - Device breakdown (mobile, desktop, tablet)
  - Browser statistics
  - Operating system distribution
  - Recent click history with IP addresses
- **QR Code Generation**: Automatically generate QR codes for shortened URLs
- **URL Expiration**: Set optional expiration dates for links
- **User Authentication**: Secure JWT-based authentication
- **Dashboard**: Overview of all URLs with performance metrics
- **Modern UI**: Clean, responsive interface built with React and TailwindCSS
- **Data Visualization**: Beautiful charts using Recharts

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **QRCode** - QR code generation
- **nanoid** - Unique ID generation
- **valid-url** - URL validation

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Axios** - HTTP client

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd url-shortener-analytics
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/urlshortener
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

### 4. Install Frontend Dependencies

```bash
cd ../client
npm install
```

## 🏃 Running the Application

### Start MongoDB

Make sure MongoDB is running on your machine or use MongoDB Atlas connection string in the `.env` file.

### Start the Backend Server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

### Start the Frontend Development Server

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
url-shortener-analytics/
├── server/
│   ├── models/
│   │   ├── User.js          # User model
│   │   ├── Url.js           # URL model
│   │   └── Click.js         # Click analytics model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── url.js           # URL management routes
│   │   └── analytics.js     # Analytics routes
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── server.js            # Main server file
│   ├── package.json
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx   # Navigation component
│   │   ├── pages/
│   │   │   ├── Login.jsx    # Login page
│   │   │   ├── Register.jsx # Registration page
│   │   │   ├── Dashboard.jsx # Main dashboard
│   │   │   ├── CreateUrl.jsx # URL creation page
│   │   │   └── Analytics.jsx # Analytics page
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Authentication context
│   │   ├── utils/
│   │   │   ├── api.js       # Axios configuration
│   │   │   └── cn.js        # Utility functions
│   │   ├── App.jsx          # Main app component
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### URL Management

- `POST /api/url/shorten` - Create a short URL
- `GET /api/url/myurls` - Get all URLs for current user
- `GET /api/url/:id` - Get specific URL details
- `DELETE /api/url/:id` - Delete a URL
- `GET /api/url/:code` - Redirect to original URL (public)

### Analytics

- `GET /api/analytics/:urlId` - Get analytics for specific URL
- `GET /api/analytics/overview/user` - Get overview analytics for user

## 🎯 Usage

### 1. Register/Login
- Create an account or login with existing credentials

### 2. Create Short URL
- Enter your long URL
- Optionally add a custom slug
- Optionally set an expiration date
- Click "Create Short URL"

### 3. View Analytics
- Go to dashboard to see all your URLs
- Click on the chart icon to view detailed analytics
- See clicks over time, device breakdown, browser stats, and more

### 4. Share
- Copy the short URL
- Download the QR code
- Track clicks in real-time

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected routes
- Input validation
- SQL injection prevention (using MongoDB)
- XSS protection (React's built-in escaping)

## 📊 Analytics Features

- **Clicks Over Time**: Line chart showing click trends
- **Device Breakdown**: Pie chart showing mobile/desktop/tablet distribution
- **Browser Statistics**: Most used browsers
- **OS Distribution**: Operating system breakdown
- **Recent Clicks**: Table showing recent click details with IP addresses
- **Top Performing URLs**: Bar chart showing best-performing links

## 🎨 UI Features

- Responsive design (mobile-friendly)
- Dark/light mode ready
- Modern card-based layout
- Interactive charts
- Copy-to-clipboard functionality
- QR code display and download
- Real-time updates

## 🚀 Deployment

### Backend Deployment (e.g., Heroku, Render)

1. Set environment variables in your hosting platform
2. Deploy the `server` directory
3. Update MongoDB URI to production database

### Frontend Deployment (e.g., Vercel, Netlify)

1. Build the frontend: `npm run build`
2. Deploy the `dist` folder
3. Set environment variable `VITE_API_URL` to your backend URL

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Built with ❤️ using MERN stack

## 🙏 Acknowledgments

- Recharts for beautiful charts
- Lucide for icons
- TailwindCSS for styling
- The open-source community

---

**Note**: This is a demonstration project. For production use, consider adding:
- Rate limiting
- Email verification
- Password reset functionality
- More comprehensive error handling
- Unit and integration tests
- CI/CD pipeline
- Monitoring and logging
