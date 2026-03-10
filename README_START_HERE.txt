# How to Run the IMS Project

You are encountering PowerShell execution policy errors. To bypass this, please use the provided batch scripts.

## Option 1: Double-Click (Easiest)
1. Navigate to `frontend\` and double-click `start_frontend.bat`.
2. Navigate to `backend\` and double-click `start_backend.bat`.

## Option 2: Command Line (cmd)
If you want to run from the terminal, use `cmd /c` before your command:

**Backend:**
```bash
cd backend
cmd /c "npm run dev"
```

**Frontend:**
```bash
cd frontend
cmd /c "npm run dev"
```
