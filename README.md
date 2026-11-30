# CyberQuiz — Online Material Platform

<p align="center">
  <strong>A cybersecurity awareness and learning platform built around interactive quizzes, educational content, and knowledge assessment.</strong>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white">
  <img alt="Flask" src="https://img.shields.io/badge/Flask-3-000000?logo=flask&logoColor=white">
</p>

---

## Overview

CyberQuiz is a web-based cybersecurity education platform designed to help users learn security concepts and assess their knowledge through interactive quiz experiences. The project includes a learner-facing application, an administrative interface, and a Flask-based backend.

## Highlights

- **Interactive learning & quizzes** — test cybersecurity knowledge with quiz-based assessments.
- **Learner interface** — dedicated frontend for users to access the platform.
- **Administration panel** — a separate web interface for platform administration.
- **Backend API** — Flask application with database integration.
- **Learning content** — educational and quiz content resources.
- **Localization resources** — Uzbek-language translation/content data included in the source.

## Tech Stack

| Area | Technologies |
|---|---|
| Learner frontend | React, TypeScript, Vite, Tailwind CSS |
| UI / animation | Framer Motion, Anime.js, Lucide |
| Admin frontend | React, Vite, Tailwind CSS |
| Backend | Python, Flask |
| Database layer | Flask-SQLAlchemy, SQLAlchemy |
| Additional libraries | Flask-CORS, Flask-Login, Pillow, ReportLab, OpenPyXL |

## Repository Structure

```text
CyberQuiz-Online-Material-Platform/
├── admin/        # Administrative frontend (React + Vite)
├── assets/       # Shared/static assets
├── backend/      # Flask backend and application logic
├── frontend/     # Learner-facing frontend (React + Vite)
├── index.html
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Mobi-Uz/CyberQuiz-Online-Material-Platform.git
cd CyberQuiz-Online-Material-Platform
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Linux / macOS**
```bash
source .venv/bin/activate
```

**Windows PowerShell**
```powershell
.venv\\Scripts\\Activate.ps1
```

Install backend dependencies and start the application:

```bash
pip install -r requirements.txt
python run.py
```

> Configure the backend's required environment settings before running it. Do not use production credentials or data in a development environment.

### 3. Start the learner frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Start the admin frontend

Open another terminal:

```bash
cd admin
npm install
npm run dev
```

Each frontend can also be built for production:

```bash
npm run build
```

## Security & Data Notice

This repository is intended for source visibility. Do not commit:

- Secrets, API keys, passwords, or private configuration
- Production databases or personal/user records
- Session cookies or authentication tokens
- Private exports, backups, or uploaded user files

Use environment variables for secrets and review your changes before pushing.

## License

**All rights reserved.** This repository is published for source visibility only. Copying, modification, redistribution, deployment, integration, or other use is not permitted without prior written authorization from the copyright holder. See [LICENSE](./LICENSE).

---

<p align="center">
  <strong>CyberQuiz — Learn. Practice. Stay Secure.</strong>
</p>
