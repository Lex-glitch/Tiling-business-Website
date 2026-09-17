# Groove & Grout — Tiling & Wooden Flooring Website

<p align="center">
  <strong>A full-stack business website for Groove & Grout, a tiling and wooden flooring service operating across Ireland.</strong>
</p>

<p align="center">
  <a href="https://www.grooveandgrout.eu">Live Website</a>
  ·
  <a href="https://github.com/alexkasujja">Developer GitHub</a>
</p>

---

## 📌 Project Overview

Groove & Grout is a responsive, full-stack business website created to give a tiling and flooring company a professional online presence.

The website allows prospective customers to:

- Explore the company's services.
- Browse completed work through an image gallery.
- Submit customer reviews and ratings.
- Send project enquiries through a contact form.
- Find contact details and social media links.
- Request a free, no-obligation quotation.

The project also includes a protected administration area for managing gallery content, customer reviews and contact enquiries.

## 🌐 Live Website

**Website:** [www.grooveandgrout.eu](https://www.grooveandgrout.eu)

## ✨ Main Features

### Public Website

- Responsive landing page with a branded hero section.
- Service cards for:
  - Bathroom tiling
  - Kitchen splashbacks
  - Wooden flooring
  - Floor tiling
  - Grout repair and renewal
  - Outdoor and patio tiling
- Project gallery with category filters.
- Gallery lightbox with image navigation.
- Customer review and rating section.
- Contact form with selectable service options.
- Contact information and service-area details.
- Instagram and TikTok links.
- Toast notifications for user feedback.
- Smooth navigation between page sections.

### Administration Area

The project includes an admin dashboard with:

- Admin login.
- JWT-based authentication.
- Gallery upload and deletion.
- Gallery categorisation.
- Customer review moderation and deletion.
- Contact enquiry management.
- Ability to mark enquiries as read.
- Links for contacting customers by email or telephone.

## 🛠️ Technology Stack

### Frontend

- **React 19**
- **React Router**
- **Tailwind CSS**
- **JavaScript / JSX**
- **Axios**
- **Lucide React** for icons
- **Sonner** for toast notifications
- **Framer Motion** and CSS transitions for interface effects
- **Create React App / CRACO**

### Backend

- **Python**
- **FastAPI**
- **MongoDB**
- **Motor** for asynchronous MongoDB access
- **Pydantic** for request and response validation
- **PyJWT** for JSON Web Tokens
- **bcrypt** for password hashing
- **Resend** for optional email notifications
- **Uvicorn-compatible FastAPI application structure**

## 🗂️ Project Structure

```text
Tiling Website/
├── backend/
│   ├── server.py
│   ├── requirements.txt
│   └── tests/
│       └── backend_test.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── App.js
│   ├── package.json
│   └── tailwind.config.js
│
├── memory/
│   └── PRD.md
│
└── README.md
```

## 🔐 Security-Related Implementation

This project gave me an opportunity to apply and explore security concepts in a practical web application.

Security-related implementation includes:

- JWT bearer authentication for administrative routes.
- Password hashing using `bcrypt`.
- Protected admin endpoints for managing gallery items, reviews and enquiries.
- Pydantic validation for incoming API data.
- Email-format validation for contact enquiries.
- Rating validation with an allowed range of 1–5.
- HTML escaping before inserting enquiry data into notification email templates.
- Environment variables for sensitive configuration such as database credentials, JWT secrets and email settings.
- CORS configuration through FastAPI middleware.

> **Note:** This project is primarily a business website and is not presented as a formally security-audited application. Further security testing and hardening would be required before treating it as production-ready for sensitive information.

## 🧪 Testing

The project includes backend tests and frontend end-to-end test reporting.

The project documentation records:

- **15/15 backend tests passing**
- Frontend end-to-end flows passing at the time of testing

Testing should be repeated after future changes to the application.

## 🚀 Running the Project Locally

### Prerequisites

Install the following:

- Node.js
- Yarn or npm
- Python 3
- MongoDB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/alexkasujja/<repository-name>.git
cd "<repository-folder>"
```

### 2. Configure the backend

Create a backend environment file and provide the required configuration values, including:

```env
MONGO_URL=your_mongodb_connection_string
DB_NAME=your_database_name
JWT_SECRET=your_long_random_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
RESEND_API_KEY=your_resend_api_key
SENDER_EMAIL=your_sender_email
NOTIFY_EMAIL=your_notification_email
```

**Never commit real credentials or secret keys to GitHub.**

Install the backend dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Start the backend using your preferred ASGI server configuration.

### 3. Configure the frontend

Open a new terminal:

```bash
cd frontend
yarn install
```

Start the frontend development server:

```bash
yarn start
```

The frontend will then be available through the local development address displayed in the terminal.

## 📚 What I Learned

Through this project, I developed practical experience in:

- Building a full-stack web application.
- Creating reusable React components.
- Connecting a React frontend to a FastAPI backend.
- Designing REST API endpoints.
- Working with MongoDB.
- Implementing authentication and protected routes.
- Validating user-submitted data.
- Managing frontend state and form submissions.
- Organising a software project into frontend, backend and reusable components.
- Considering security during application development.

## 🔭 Possible Future Improvements

Planned or potential improvements include:

- Moving image storage from Base64 data stored in MongoDB to object storage.
- Adding configurable review-approval workflows.
- Adding an Ireland service-area map or county selector.
- Improving SEO metadata and adding a sitemap.
- Adding before-and-after gallery sliders.
- Adding a WhatsApp contact button.
- Expanding automated security testing.
- Introducing stronger production security controls such as rate limiting, stricter CORS policies and improved secret management.

## 👨‍💻 About the Developer

I am a Cybersecurity student at SETU in Ireland, currently developing practical skills in penetration testing through eCollege and Hack The Box.

I am interested in:

- Ethical hacking
- Penetration testing
- Network security
- Secure application development
- Web security
- Continuous technical learning

I built this project to gain hands-on experience in software development while exploring how cybersecurity principles can be applied to real-world web applications.

- **GitHub:** [github.com/alexkasujja](https://github.com/alexkasujja)
- **Live Project:** [www.grooveandgrout.eu](https://www.grooveandgrout.eu)

---

## ⚠️ Disclaimer

This project was developed for a real business website. Any security testing must be carried out only with explicit authorisation and within an agreed scope.
