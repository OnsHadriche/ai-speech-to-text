"""Template service: unified access to built-in and uploaded templates."""

from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from app.models.template import Template
from app.models.user import User
from templates.registry import TemplateDefinition, get_template as _builtin_get


def _row_to_definition(row: Template) -> TemplateDefinition:
    return TemplateDefinition(
        id=row.id,
        name=row.name,
        description=row.description or "",
        supported_languages=row.supported_languages or [],
        supported_subjects=row.supported_subjects or [],
        direction=row.direction or "rtl",
        structure=row.structure or [],
        segment_types=row.segment_types or [],
        formatting=row.formatting or {},
        page_layout=row.page_layout or {},
        ai_instructions=row.ai_instructions or "",
        watermark=row.watermark,
    )


def list_templates(
    db: Session,
    user: User | None = None,
    language: str | None = None,
    subject: str | None = None,
    document_type: str | None = None,
    source: str | None = None,
) -> list[TemplateDefinition]:
    q = db.query(Template)
    # Built-ins (user_id null) plus current user's uploads
    if user is not None:
        q = q.filter((Template.user_id.is_(None)) | (Template.user_id == user.id))
    else:
        q = q.filter(Template.user_id.is_(None))

    if language:
        q = q.filter(Template.supported_languages.contains([language]))  # type: ignore
    if subject:
        q = q.filter(Template.supported_subjects.contains([subject]))  # type: ignore
    if document_type:
        q = q.filter(Template.document_type == document_type)
    if source:
        q = q.filter(Template.source == source)

    rows = q.all()
    # Fallback to in-memory built-ins if DB empty
    if not rows:
        builtin = _builtin_get_all(language, subject)
        return builtin
    return [_row_to_definition(r) for r in rows]


def _builtin_get_all(language, subject):
    from templates.registry import list_templates as _lt
    return _lt(language=language, subject=subject)


def get_template(
    db: Session | None = None,
    template_id: str | None = None,
    user: User | None = None,
) -> TemplateDefinition | None:
    if not template_id:
        return None
    if db is not None:
        row = db.get(Template, template_id)
        if row is not None:
            if row.user_id is not None and (user is None or row.user_id != user.id):
                return None
            return _row_to_definition(row)
    return _builtin_get(template_id)


def create_template(
    db: Session,
    definition: dict[str, Any],
    user: User,
    source: str = "uploaded",
) -> TemplateDefinition:
    row = Template(
        id=definition["id"],
        user_id=user.id,
        source=source,
        name=definition["name"],
        description=definition.get("description"),
        supported_languages=definition.get("supported_languages", []),
        supported_subjects=definition.get("supported_subjects", []),
        document_type=definition.get("document_type"),
        direction=definition.get("direction", "rtl"),
        structure=definition.get("structure", []),
        segment_types=definition.get("segment_types", []),
        formatting=definition.get("formatting", {}),
        page_layout=definition.get("page_layout", {}),
        ai_instructions=definition.get("ai_instructions"),
        watermark=definition.get("watermark"),
        original_filename=definition.get("original_filename"),
        mime_type=definition.get("mime_type"),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _row_to_definition(row)


def delete_template(db: Session, template_id: str, user: User) -> bool:
    row = db.get(Template, template_id)
    if row is None:
        return False
    if row.source == "built_in":
        raise PermissionError("Built-in templates cannot be deleted.")
    if row.user_id != user.id:
        raise PermissionError("Not the owner of this template.")
    db.delete(row)
    db.commit()
    return True
PY
echo done