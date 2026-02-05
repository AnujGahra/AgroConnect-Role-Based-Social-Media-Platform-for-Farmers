# 🌱 AgroConnect

AgroConnect is a **full-stack, production-grade social networking platform for farmers**. The application enables farmers to connect, share crop-related knowledge, and receive smart assistance, while ensuring **security, authenticity, and scalability** through admin verification and JWT-based authentication.

---

## 📌 Problem Statement

Farmers often lack a **trusted digital platform** to:

* Share crop experiences and images
* Learn from other farmers
* Avoid fake or unverified users
* Get smart farming guidance

AgroConnect solves this by providing a **verified, role-based social media platform** designed specifically for farmers.

---

## 🎯 Key Features

### 👨‍🌾 Farmer Features

* OTP-based registration and login
* Login allowed **only after admin approval**
* Create crop-related posts with:

  * Crop title
  * Description
  * Image upload (Cloudinary)
* Like and comment on posts
* Scrollable social feed (LinkedIn-style)
* Farmer profile page displaying:

  * Personal details
  * All posts created
  * All comments made
* Search posts by:

  * Crop title
  * Description
  * Crop type

---

### 🛠️ Admin Features

* OTP-based admin login
* Admin dashboard with statistics:

  * Total farmers
  * Approved farmers
  * Pending farmers
  * Rejected farmers
* Approve or reject farmer registrations
* View all posts
* Like and comment on posts
* Admin profile management

---

## 🔐 Authentication & Security

* OTP-based authentication (password-less)
* JWT-based stateless authentication
* Role-based access control (ADMIN / FARMER)
* Protected backend APIs using Spring Security
* Protected frontend routes using React
* Secure handling of secrets using environment variables

---

## 🧰 Tech Stack

### Backend

* **Spring Boot**
* Spring Security
* JWT Authentication
* Spring Data JPA (Hibernate)
* MySQL

### Frontend

* **React (Vite)**
* React Router
* Context API
* Axios
* Modern responsive UI

### Cloud & Tools

* **Cloudinary** (Image storage)
* Maven
* Git
* Postman

---

## 🏗️ Project Architecture

```
React Frontend
   |
   | REST APIs (JWT)
   v
Spring Boot Backend
   |
   | JPA / Hibernate
   v
MySQL Database

Cloudinary (Image Storage)
```

---

## 📂 Backend Folder Structure

```
com.agroconnect
 ├── config        # Security, CORS, App config
 ├── controller    # REST controllers
 ├── dto           # Data Transfer Objects
 ├── entity        # JPA Entities
 ├── enums         # Role, Status enums
 ├── exception     # Global exception handling
 ├── repository    # JPA repositories
 ├── security      # JWT utilities & filters
 ├── service       # Business logic interfaces
 └── service.impl  # Business logic implementations
```

---

## 📂 Frontend Folder Structure

```
src
 ├── assets        # Images, icons
 ├── components    # Reusable UI components
 ├── context       # AuthContext (JWT & role)
 ├── pages         # Route-based pages
 ├── services      # Axios API configuration
 ├── App.jsx       # Routing & layout
 └── main.jsx      # Entry point
```

---

## 🔄 Application Workflow

### 📝 Registration Flow

1. Farmer registers using phone number + OTP
2. Account status set to **PENDING**
3. Admin reviews and approves the farmer
4. Approved farmer can log in

### 🔑 JWT Authentication Flow

1. User logs in with OTP
2. Backend generates JWT with role
3. JWT sent to frontend
4. Token stored in AuthContext / localStorage
5. JWT attached to every API request
6. Backend validates JWT for each request

---

## 🧠 Database Design (Key Relations)

* **User ↔ Post** : One-to-Many
* **Post ↔ Comment** : One-to-Many
* **User ↔ Post (Likes)** : Many-to-Many

---

## 📈 Benefits

* Solves a real-world agricultural problem
* Secure and verified platform
* Scalable, stateless architecture
* Clean and maintainable codebase
* Modern UI/UX

---

## ⚠️ Limitations

* Internet dependency
* Manual admin approval
* No real-time notifications
* Limited offline support

---

## 🚀 Future Enhancements

* Real-time notifications (WebSockets)
* Advanced AI crop assistance
* Multi-language support
* Offline support (PWA)
* Chat between farmers

---

## ▶️ How to Run the Project

### Backend

```bash
# Configure application.properties
# Run Spring Boot application
mvn spring-boot:run
```

### Frontend

```bash
npm install
npm run dev
```

---

## 👨‍💻 Author

**Anuj Kumar**
Full Stack Developer | Spring Boot | React

---

## ⭐ Conclusion

AgroConnect is a **secure, scalable, and production-ready social networking platform** built using modern technologies, designed to empower farmers through verified digital collaboration.

---

> "Built with real-world requirements, industry best practices, and scalability in mind."
