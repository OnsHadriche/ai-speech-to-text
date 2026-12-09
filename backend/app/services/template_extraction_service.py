"""Extract a TemplateDefinition from an uploaded DOCX file."""

from __future__ import annotations

import io
import re
from typing import Any

from docx import Document as DocxDocument
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

ALIGNMENT_MAP = {
    WD_ALIGN_PARAGRAPH.LEFT: "left",
    WD_ALIGN_PARAGRAPH.CENTER: "center",
    WD_ALIGN_PARAGRAPH.RIGHT: "right",
    WD_ALIGN_PARAGRAPH.JUSTIFY: "justify",
}

BASE_SEGMENT_TYPES = [
    "title", "subtitle", "heading", "subheading", "paragraph",
    "question", "answer", "exercise_instruction", "list_item",
    "conclusion", "other",
]


def _is_rtl_text(text: str) -> bool:
    arabic_chars = re.findall(r"[؀-ۿݐ-ݿ]", text)
    return len(arabic_chars) > len(text) * 0.1


def _cm(value) -> float:
    try:
        return round(value.cm, 2) if value is not None else 0.0
    except Exception:
        return 0.0


def extract_from_docx(
    file_bytes: bytes,
    name: str,
    subject: str | None = None,
    document_type: str | None = None,
    language: str | None = None,
    ai_instructions: str | None = None,
) -> dict[str, Any]:
    doc = DocxDocument(io.BytesIO(file_bytes))

    # --- Headings / structure ---
    structure: list[str] = []
    seen_headings: set[str] = set()
    for para in doc.paragraphs:
        style_name = (para.style.name or "").lower()
        if "heading" in style_name or style_name.startswith("title"):
            text = para.text.strip()
            if text and text not in seen_headings:
                seen_headings.add(text)
                structure.append(text)

    if not structure:
        structure = [f"Section {i + 1}" for i in range(max(1, len(doc.paragraphs) // 10))]

    # --- Formatting per style ---
    formatting: dict[str, dict[str, Any]] = {}
    style_seen: set[str] = set()
    for para in doc.paragraphs:
        style_name = para.style.name or "Normal"
        if style_name in style_seen:
            continue
        style_seen.add(style_name)

        run = para.runs[0] if para.runs else None
        font_name = "Arial"
        font_size = 12
        bold = False
        italic = False
        if run is not None:
            if run.font.name:
                font_name = run.font.name
            if run.font.size:
                font_size = int(run.font.size.pt)
            if run.font.bold is not None:
                bold = bool(run.font.bold)
            if run.font.italic is not None:
                italic = bool(run.font.italic)

        alignment = "left"
        if para.alignment is not None:
            alignment = ALIGNMENT_MAP.get(para.alignment, "left")

        key = style_name.lower().replace(" ", "_")
        formatting[key] = {
            "font_name": font_name,
            "font_size": font_size,
            "bold": bold,
            "italic": italic,
            "alignment": alignment,
            "space_before": int(para.paragraph_format.space_before.pt) if para.paragraph_format.space_before else 0,
            "space_after": int(para.paragraph_format.space_after.pt) if para.paragraph_format.space_after else 8,
        }

    # --- Page layout ---
    section = doc.sections[0] if doc.sections else None
    page_layout: dict[str, Any] = {
        "margin_top_cm": 2.0,
        "margin_bottom_cm": 2.0,
        "margin_left_cm": 2.0,
        "margin_right_cm": 2.0,
        "page_size": "A4",
    }
    if section is not None:
        page_layout["margin_top_cm"] = _cm(section.top_margin)
        page_layout["margin_bottom_cm"] = _cm(section.bottom_margin)
        page_layout["margin_left_cm"] = _cm(section.left_margin)
        page_layout["margin_right_cm"] = _cm(section.right_margin)
        width_cm = _cm(section.page_width)
        if width_cm and width_cm > 20:
            page_layout["page_size"] = "A4"

    # --- Direction ---
    sample_text = " ".join(p.text for p in doc.paragraphs[:20])
    direction = "rtl" if _is_rtl_text(sample_text) else "ltr"
    # also check section rtl
    try:
        if section is not None and section._sectPr is not None:
            bidi = section._sectPr.find(
                "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}bidi"
            )
            if bidi is not None:
                direction = "rtl"
    except Exception:
        pass

    # --- Segment types ---
    segment_types = list(BASE_SEGMENT_TYPES)
    for style_name in style_seen:
        lower = style_name.lower()
        if "heading" in lower and "heading" not in segment_types:
            segment_types.append("heading")
        if "title" in lower and "title" not in segment_types:
            segment_types.append("title")

    # --- AI instructions ---
    if not ai_instructions:
        ai_instructions = (
            f"This is a {document_type or 'document'} template"
            + (f" for subject '{subject}'." if subject else ".")
            + f" Structure: {', '.join(structure[:8])}."
            + f" Use {direction.upper()} layout."
            + " Preserve original content and apply the extracted formatting."
        )

    supported_languages = [language] if language else ["ar"]
    supported_subjects = [subject] if subject else []

    import uuid

    return {
        "id": f"uploaded_{uuid.uuid4().hex[:8]}",
        "name": name,
        "description": f"Uploaded template: {name}",
        "supported_languages": supported_languages,
        "supported_subjects": supported_subjects,
        "document_type": document_type,
        "direction": direction,
        "structure": structure,
        "segment_types": segment_types,
        "formatting": formatting,
        "page_layout": page_layout,
        "ai_instructions": ai_instructions,
    }
PY
echo done