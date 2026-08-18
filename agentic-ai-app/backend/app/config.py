from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = Field(default='development', alias='APP_ENV')
    app_name: str = Field(default='agentic-ai-incident-app', alias='APP_NAME')
    api_host: str = Field(default='0.0.0.0', alias='API_HOST')
    api_port: int = Field(default=8001, alias='API_PORT')
    cors_origins: str = Field(default='http://localhost:3001', alias='CORS_ORIGINS')

    model_provider: str = Field(default='openai', alias='MODEL_PROVIDER')
    model_name: str = Field(default='gpt-4o-mini', alias='MODEL_NAME')
    openai_api_key: str | None = Field(default=None, alias='OPENAI_API_KEY')
    langchain_api_key: str | None = Field(default=None, alias='LANGCHAIN_API_KEY')
    langgraph_api_key: str | None = Field(default=None, alias='LANGGRAPH_API_KEY')

    otel_enabled: bool = Field(default=True, alias='OTEL_ENABLED')
    otel_exporter_endpoint: str = Field(default='http://localhost:4318', alias='OTEL_EXPORTER_ENDPOINT')
    datadog_enabled: bool = Field(default=False, alias='DATADOG_ENABLED')
    datadog_api_key: str | None = Field(default=None, alias='DATADOG_API_KEY')
    datadog_app_key: str | None = Field(default=None, alias='DATADOG_APP_KEY')

    hotel_booking_api_base_url: str = Field(default='http://localhost:4000', alias='HOTEL_BOOKING_API_BASE_URL')
    agentic_ai_protocol: Literal['rest', 'sse', 'websocket'] = Field(default='rest', alias='AGENTIC_AI_PROTOCOL')

    model_config = SettingsConfigDict(env_file='.env', case_sensitive=False)


@lru_cache
def get_settings() -> Settings:
    return Settings()
