# Course Management System (MVP)

A platform for instructors to create courses and lessons, and for students to enroll and learn.

## Features

### For Students
- **Browse Courses**: View available courses and their details.
- **Enrollment**: Join courses to start learning.
- **My Learning**: Keep track of enrolled courses.
- **Lesson Viewer**: Access lessons with video and PDF content.

### For Instructors
- **Instructor Dashboard**: Manage your courses.
- **Create Courses**: Add new courses with titles, descriptions, and thumbnails.
- **Course Builder**: Add and manage lessons within courses, including video and PDF uploads.

### Common
- **Authentication**: Secure login and registration with role-based access control.
- **Media Support**: Integration with Cloudinary for image and file uploads.

## Tech Stack

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express, MySQL, JWT
- **Storage**: Cloudinary (for media files)

## Getting Started

### Prerequisites
- Node.js and npm
- MySQL

### Database Setup
1. Create a MySQL database:
   ```sql
   CREATE DATABASE course_management_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Import the schema:
   ```bash
   mysql -u your_user -p course_management_system < backend/sql/schema.sql
   ```

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and fill in your credentials (DB, JWT, Cloudinary).
4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm start
   ```

## Project Structure
- `backend/`: Express server, database configuration, routes, and controllers.
- `frontend/`: React application with pages and components.
