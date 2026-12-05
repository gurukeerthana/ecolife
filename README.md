# EcoLife — Small Actions, Big Impact

A campus sustainability web application featuring a **Landing Page** with front-page sign-in options, a **Welcome Page**, and an interactive **Eco Dashboard** backed by PHP & MySQL (with automatic local preview fallback when opened statically).

## Requirements

- **PHP 8.0+** with `mysqli`, `fileinfo`, `mbstring`, `json`, and `session` extensions (included with XAMPP at `C:\xampp\php\php.exe`)
- **MySQL / MariaDB** running on `localhost:3306` with user `root` and empty password (XAMPP default; configured in `backend/database.php`)
- **Modern web browser**

## Project Structure

- `index.html` — Landing Page (with front-page Sign In / Create Account / Student Demo / Guest Access), Welcome Page, and Dashboard views
- `style.css` — Responsive styling across Landing, Welcome, and Dashboard views
- `script.js` — Frontend navigation, authentication integration, Welcome Page state, and dashboard logic
- `backend/auth.php` — Session-based registration, login, profile update, and logout API
- `backend/database.php` & `backend/db.php` — MySQL (`ecolife_db`) connection
- `backend/schema.sql` — Database schema for `users` and `activities` tables
- `backend/submit_activity.php` — Activity photo upload & MySQL persistence endpoint
- `uploads/` — Uploaded activity photo storage
- `start.ps1` — One-command launcher for MySQL schema check + PHP dev server

## Running the Project

### Option 1: One-command start (PowerShell)

```powershell
.\start.ps1
```

Then open: `http://127.0.0.1:8080/index.html`

### Option 2: Manual PHP + MySQL setup

1. Start MySQL (e.g., via XAMPP Control Panel).
2. Import the database schema:
   ```powershell
   Get-Content backend\schema.sql -Raw | C:\xampp\mysql\bin\mysql.exe -u root
   ```
3. Start the PHP server:
   ```powershell
   C:\xampp\php\php.exe -S 127.0.0.1:8080
   ```
4. Visit `http://127.0.0.1:8080/index.html`.
