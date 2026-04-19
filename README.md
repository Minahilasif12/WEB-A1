# PulseOps Admin Dashboard (Frontend Only)

A complete multi-page admin dashboard web application built with HTML, CSS, and JavaScript.

## Tech Stack

- HTML for page structure
- CSS for layout, styling, and responsiveness
- JavaScript for logic, interactivity, charts, and localStorage data handling
- Chart.js (CDN) for chart rendering

## Assignment Rules Followed

- No backend used
- Data handled with mock arrays + localStorage
- Multi-page navigation is connected
- Simulated authentication implemented with localStorage
- Route protection added on protected pages
- CRUD and filtering features implemented without full page reload
- Responsive design included for desktop and mobile

## Pages

- Landing: index.html
- Login: login.html
- Signup: signup.html
- Dashboard: dashboard.html
- Users: users.html
- Products: products.html
- Analytics: analytics.html
- Notifications: notifications.html
- Settings: settings.html

## Key Functional Coverage

### Authentication

- Signup stores user object in localStorage: { email, password }
- Login validates stored user credentials
- Session flag stored in localStorage
- Protected pages redirect to login if not logged in
- Logout clears session and redirects to login

### Dashboard

- Sidebar + header layout
- Dynamic cards for users, orders, revenue
- Revenue chart using mock order data

### Users

- User table with Name, Email, Role, Status
- Add, Edit, Delete user
- Search and status filtering
- Persistent data in localStorage

### Products

- Product table with Name, Price, Status, Picture, Quantity
- Add, Update, Delete product
- Add mock order action that updates orders data for dashboard/analytics
- Filtering and sorting logic
- Persistent data in localStorage

### Analytics

- Bar chart for orders by month
- Pie chart for product status split
- Line chart for revenue trend

### Notifications

- Notification list display
- Mark as read or unread
- Delete notifications
- Mark all as read
- Storage handling with localStorage

### Settings

- Profile form (name + email)
- Password change (mock)
- Dark mode toggle saved in localStorage

### UI and UX

- Responsive layout across desktop/tablet/mobile
- Improved visual design with gradients, glass effects, and hover interactions
- Sidebar overlay and Escape-to-close behavior on mobile

## Project Structure

- assets/css/main.css
- assets/js/storage.js
- assets/js/common.js
- assets/js/landing.js
- assets/js/login.js
- assets/js/signup.js
- assets/js/dashboard.js
- assets/js/users.js
- assets/js/products.js
- assets/js/analytics.js
- assets/js/notifications.js
- assets/js/settings.js

## How To Run

1. Open index.html in a browser.
2. Create account from signup page.
3. Login and navigate all protected pages using sidebar.

## Deployment

This project is static and can be deployed directly to:

- GitHub Pages
- Netlify
- Vercel (static project)
