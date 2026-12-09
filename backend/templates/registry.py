"""Configurable educational document templates.

Templates are loaded from JSON files under ``backend/templates/definitions/``
so they can be edited without touching code or AI prompts, as required by the
project vision.
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


DEFINITIONS_DIR = Path(__file__).resolve().parent / "definitions"


@dataclass(frozen=True)
class TemplateDefinition:
    id: str
    name: str
    description: str
    supported_languages: list[str]
    supported_subjects: list[str]
    direction: str  # "rtl" or "ltr" (default direction; may be derived from language)
    structure: list[str]
    segment_types: list[str]
    formatting: dict[str, dict[str, Any]] = field(default_factory=dict)
    page_layout: dict[str, Any] = field(default_factory=dict)
    ai_instructions: str = ""
    watermark: str | None = None


def _load_template(path: Path) -> TemplateDefinition:
    with path.open(encoding="utf-8") as handle:
        data = json.load(handle)

    return TemplateDefinition(
        id=data["id"],
        name=data["name"],
        description=data.get("description", ""),
        supported_languages=data.get("supported_languages", ["ar"]),
        supported_subjects=data.get("supported_subjects", []),
        direction=data.get("direction", "rtl"),
        structure=data.get("structure", []),
        segment_types=data.get("segment_types", []),
        formatting=data.get("formatting", {}),
        page_layout=data.get("page_layout", {}),
        ai_instructions=data.get("ai_instructions", ""),
        watermark=data.get("watermark"),
    )


def load_templates() -> dict[str, TemplateDefinition]:
    templates: dict[str, TemplateDefinition] = {}

    if not DEFINITIONS_DIR.exists():
        return templates

    for path in sorted(DEFINITIONS_DIR.glob("*.json")):
        template = _load_template(path)
        templates[template.id] = template

    return templates


TEMPLATES: dict[str, TemplateDefinition] = load_templates()


def get_template(template_id: str) -> TemplateDefinition | None:
    return TEMPLATES.get(template_id)


def list_templates(
    language: str | None = None,
    subject: str | None = None,
) -> list[TemplateDefinition]:
    result = list(TEMPLATES.values())

    if language:
        result = [t for t in result if language in t.supported_languages]

    if subject:
        result = [t for t in result if subject in t.supported_subjects]

    return result