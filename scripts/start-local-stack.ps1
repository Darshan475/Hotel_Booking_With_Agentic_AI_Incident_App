Write-Host "Starting hotel Node Lambda backend on port 4000..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot/../services/hotel-lambda'; npm install; npm run dev"

Write-Host "Starting AI FastAPI backend on port 8001..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot/../services/ai-fastapi'; python -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt; uvicorn app.main:app --reload --port 8001"

Write-Host "Local stack launch initiated."
Write-Host "Node Lambda API: http://localhost:4000"
Write-Host "AI API: http://localhost:8001"
