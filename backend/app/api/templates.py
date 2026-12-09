from fastapi import APIRouter, Depends, Query
from app.core.security import get_current_user
from app.models.user import User

from templates.registry import list_templates, get_template

router = APIRouter(prefix="/api/templates", tags=["Templates"])


@router.get("/")
def list_templates_endpoint(
    language: str | None = Query(default=None),
    subject: str | None = Query(default=None),
    current_user: User = Depends(get_current_user),
):
    templates = list_templates(language=language, subject=subject)
    return [
        {
            "id": t.id,
            "name": t.name,
            "description": t.description,
            "supported_languages": t.supported_languages,
            "supported_subjects": t.supported_subjects,
            "direction": t.direction,
            "structure": t.structure,
            "segment_types": t.segment_types,
            "formatting": t.formatting,
            "page_layout": t.page_layout,
            "watermark": t.watermark,
        }
        for t in templates
    ]


@router.get("/{template_id}")
def get_template_endpoint(template_id: str, current_user: User = Depends(get_current_user)):
    template = get_template(template_id)
    if template is None:
        from fastapi import HTTPException, status

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template not found.",
        )
    return {
        "id": template.id,
        "name": template.name,
        "description": template.description,
        "supported_languages": template.supported_languages,
        "supported_subjects": template.supported_subjects,
        "direction": template.direction,
        "structure": template.structure,
        "segment_types": template.segment_types,
        "formatting": template.formatting,
        "page_layout": template.page_layout,
        "ai_instructions": template.ai_instructions,
        "watermark": template.watermark,
    }