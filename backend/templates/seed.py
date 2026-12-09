"""Idempotent seeding of built-in JSON templates into the templates table."""

from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy.orm import Session

from app.models.template import Template
from templates.registry import _load_template, DEFINITIONS_DIR

# Mapping from TemplateDefinition field to Template column (identity for most)
_FIELD_MAP = {
    "id": "id",
    "name": "name",
    "description": "description",
    "supported_languages": "supported_languages",
    "supported_subjects": "supported_subjects",
    "direction": "direction",
    "structure": "structure",
    "segment_types": "segment_types",
    "formatting": "formatting",
    "page_layout": "page_layout",
    "ai_instructions": "ai_instructions",
    "watermark": "watermark",
}


def seed_builtin_templates(db: Session) -> int:
    """Upsert all JSON definitions as built-in templates. Returns count upserted."""
    if not DEFINITIONS_DIR.exists():
        return 0

    count = 0
    for path in sorted(DEFINITIONS_DIR.glob("*.json")):
        with path.open(encoding="utf-8") as handle:
            data = json.load(handle)

        template_id = data["id"]
        row = db.get(Template, template_id)

        values = {
            "user_id": None,
            "source": "built_in",
            "name": data.get("name", template_id),
            "description": data.get("description", ""),
            "supported_languages": data.get("supported_languages", ["ar"]),
            "supported_subjects": data.get("supported_subjects", []),
            "document_type": data.get("document_type"),
            "direction": data.get("direction", "rtl"),
            "structure": data.get("structure", []),
            "segment_types": data.get("segment_types", []),
            "formatting": data.get("formatting", {}),
            "page_layout": data.get("page_layout", {}),
            "ai_instructions": data.get("ai_instructions", ""),
            "watermark": data.get("watermark"),
            "original_filename": None,
            "mime_type": None,
        }

        if row is None:
            row = Template(id=template_id, **values)
            db.add(row)
        else:
            # Only overwrite built-in rows; never touch uploaded ones.
            if row.source != "built_in":
                continue
            for k, v in values.items():
                setattr(row, k, v)

        count += 1

    db.commit()
    return count
