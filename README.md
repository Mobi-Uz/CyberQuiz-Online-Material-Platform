# CyberQuiz — Online Material Platform

A cybersecurity awareness and online learning platform with interactive quizzes, educational materials, user rankings, and an administrative interface.

## Project structure

- `frontend/` — learner-facing web application (React + Vite)
- `admin/` — administrative web interface (React + Vite)
- `backend/` — API and application backend (Flask)
- `assets/` — shared built assets included in the source backup

## Development

### Backend

1. Enter `backend/`.
2. Create and activate a Python virtual environment.
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure the required environment variables (see the backend configuration file).
5. Run the application using the project's entry point:
   ```bash
   python run.py
   ```

### Frontend

For each of `frontend/` and `admin/`:

```bash
npm install
npm run dev
```

## Data and secrets

Production databases, user records, uploaded media, exports, credentials, and environment files are intentionally excluded from this repository. Never commit real secrets or production data.


## License

Copyright (c) 2026. All rights reserved. This repository is published for source visibility only. No permission is granted to copy, modify, redistribute, deploy, integrate, or use this software commercially or non-commercially without prior written authorization from the copyright holder. See `LICENSE`.
