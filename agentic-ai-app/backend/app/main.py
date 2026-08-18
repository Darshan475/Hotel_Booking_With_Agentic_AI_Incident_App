from __future__ import annotations

from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings

settings = get_settings()
app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(',') if origin.strip()],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/health')
async def health() -> dict[str, Any]:
    return {'status': 'ok', 'service': settings.app_name, 'mode': 'agentic-ai'}


@app.get('/api/incidents')
async def get_incidents() -> dict[str, Any]:
    return {
        'results': [
            {'id': 'INC-2041', 'service': 'Hotel Booking API', 'severity': 'critical', 'state': 'investigating'},
            {'id': 'INC-2042', 'service': 'DynamoDB', 'severity': 'high', 'state': 'mitigated'},
            {'id': 'INC-2043', 'service': 'Notification Queue', 'severity': 'medium', 'state': 'watching'}
        ]
    }


@app.post('/api/incidents/investigate')
async def investigate(payload: dict[str, Any]) -> dict[str, Any]:
    try:
        incident_id = payload.get('incident_id', 'INC-UNKNOWN')
        return {
            'status': 'accepted',
            'incident_id': incident_id,
            'summary': 'Root cause likely points to dependency throttling and elevated latency in booking orchestration.',
            'confidence': 0.96,
            'actions': [
                'Validate DynamoDB throughput and retries',
                'Check deployment regression and recent config drift',
                'Fail over booking flow for a healthy region if necessary'
            ]
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post('/api/runbooks')
async def get_runbook(payload: dict[str, Any]) -> dict[str, Any]:
    return {
        'incident_id': payload.get('incident_id', 'INC-UNKNOWN'),
        'plan': [
            'Check downstream dependency health',
            'Restart degraded worker pods',
            'Review deployment diff and rollback if required',
            'Approve and verify recovery after TTL and retry policy correction'
        ]
    }
