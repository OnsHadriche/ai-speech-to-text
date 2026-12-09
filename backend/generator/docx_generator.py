from pathlib import Path
from typing import Any, Optional

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, Emu
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

from generator.formatting_rules import (
    get_formatting_for_segment,
)
from templates.registry import get_template


def _add_watermark(doc: Document, watermark_path: Path) -> None:
    """
    Add a watermark image to all sections of the document.

    The watermark is added as a header picture with behind-text wrapping.
    """
    try:
        from docx.shared import Inches, Emu
        from docx.oxml.ns import qn
    except ImportError:
        return

    for section in doc.sections:
        # Create or get the header
        header = section.header
        if not header.paragraphs:
            header.add_paragraph()
        paragraph = header.paragraphs[0]
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER

        # Add the watermark image
        run = paragraph.add_run()
        # Add picture with behind-text wrapping
        try:
            run.add_picture(str(watermark_path), width=Emu(9144000), height=Emu(9144000))  # ~8 inches
        except Exception:
            # If image fails, skip watermark
            return

        # Set the picture to be behind text (watermark effect)
        # This requires manipulating the XML directly
        for drawing in run._element.findall(".//{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}inline"):
            # Get the parent (anchor or inline)
            parent = drawing.getparent()
            if parent is not None and parent.tag.endswith("inline"):
                # Convert inline to anchor for behind-text
                anchor = OxmlElement("wp:anchor")
                anchor.set(qn("wp:behindDoc"), "1")
                anchor.set(qn("wp:allowOverlap"), "1")
                anchor.set(qn("wp:locked"), "0")
                anchor.set(qn("wp:layoutInCell"), "1")
                anchor.set(qn("wp:relativeHeight"), "251658240")

                # Copy all children from inline to anchor
                for child in list(drawing):
                    anchor.append(child)

                # Replace inline with anchor
                parent.insert(parent.index(drawing), anchor)
                parent.remove(drawing)

                # Add positioning
                position_h = OxmlElement("wp:positionH")
                position_h.set(qn("wp:relativeFrom"), "margin")
                align = OxmlElement("wp:align")
                align.set(qn("wp:val"), "center")
                position_h.append(align)
                anchor.insert(0, position_h)

                position_v = OxmlElement("wp:positionV")
                position_v.set(qn("wp:relativeFrom"), "margin")
                align_v = OxmlElement("wp:align")
                align_v.set(qn("wp:val"), "center")
                position_v.append(align_v)
                anchor.insert(1, position_v)

                # Add extent
                extent = OxmlElement("wp:extent")
                extent.set(qn("wp:cx"), "9144000")
                extent.set(qn("wp:cy"), "9144000")
                anchor.append(extent)

                # Add effect extent
                effect_extent = OxmlElement("wp:effectExtent")
                effect_extent.set(qn("wp:l"), "0")
                effect_extent.set(qn("wp:t"), "0")
                effect_extent.set(qn("wp:r"), "0")
                effect_extent.set(qn("wp:b"), "0")
                anchor.append(effect_extent)

                # Add wrap none (behind text)
                wrap_none = OxmlElement("wp:wrapNone")
                anchor.append(wrap_none)

                # Add docPr
                doc_pr = OxmlElement("wp:docPr")
                doc_pr.set(qn("wp:id"), "1")
                doc_pr.set(qn("wp:name"), "Watermark")
                anchor.append(doc_pr)

                # Add cNvGraphicFramePr
                c_nv = OxmlElement("wp:cNvGraphicFramePr")
                graphic_frame_locks = OxmlElement("a:graphicFrameLocks")
                graphic_frame_locks.set(qn("xmlns:a"), "http://schemas.openxmlformats.org/drawingml/2006/main")
                c_nv.append(graphic_frame_locks)
                anchor.append(c_nv)


ALIGNMENT_MAP = {
    "left": WD_ALIGN_PARAGRAPH.LEFT,
    "center": WD_ALIGN_PARAGRAPH.CENTER,
    "right": WD_ALIGN_PARAGRAPH.RIGHT,
    "justify": WD_ALIGN_PARAGRAPH.JUSTIFY,
}


def _set_paragraph_rtl(paragraph) -> None:
    """Set paragraph direction to right-to-left."""

    p_pr = paragraph._p.get_or_add_pPr()

    bidi = OxmlElement("w:bidi")
    bidi.set(qn("w:val"), "1")

    p_pr.append(bidi)


def _set_run_rtl(run) -> None:
    """Set run text direction to right-to-left."""

    r_pr = run._r.get_or_add_rPr()

    rtl = OxmlElement("w:rtl")
    rtl.set(qn("w:val"), "1")

    r_pr.append(rtl)


def _set_run_font(run, font_name: str, font_size: int) -> None:
    """Configure Latin and Arabic font settings."""

    run.font.name = font_name
    run.font.size = Pt(font_size)

    r_pr = run._r.get_or_add_rPr()

    fonts = r_pr.rFonts

    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        r_pr.insert(0, fonts)

    fonts.set(qn("w:ascii"), font_name)
    fonts.set(qn("w:hAnsi"), font_name)
    fonts.set(qn("w:cs"), font_name)
    fonts.set(qn("w:eastAsia"), font_name)


def _configure_paragraph(
    paragraph,
    formatting,
) -> None:
    """Apply paragraph-level formatting."""

    paragraph.alignment = ALIGNMENT_MAP.get(
        formatting.alignment,
        WD_ALIGN_PARAGRAPH.RIGHT,
    )

    paragraph.paragraph_format.space_before = Pt(
        formatting.space_before
    )

    paragraph.paragraph_format.space_after = Pt(
        formatting.space_after
    )

    paragraph.paragraph_format.keep_with_next = (
        formatting.keep_with_next
    )

    if formatting.first_line_indent:
        paragraph.paragraph_format.first_line_indent = Pt(
            formatting.first_line_indent
        )

    if formatting.left_indent:
        paragraph.paragraph_format.left_indent = Pt(
            formatting.left_indent
        )

    if formatting.rtl:
        _set_paragraph_rtl(paragraph)


def _add_segment(
    doc: Document,
    segment: dict[str, Any],
    template_id: str | None = None,
    language: str | None = None,
) -> None:
    """
    Add one classified segment to the DOCX.

    Text is taken from original_text.
    Formatting is selected using selected_type.
    """

    text = segment.get("original_text", "")

    if text is None:
        text = ""

    segment_type = segment.get("selected_type")

    formatting = get_formatting_for_segment(
        segment_type,
        template_id=template_id,
        language=language,
    )

    paragraph = doc.add_paragraph()

    _configure_paragraph(
        paragraph,
        formatting,
    )

    # Add a bullet marker for list items.
    if segment_type == "list_item":
        run = paragraph.add_run("• ")

        _set_run_font(
            run,
            formatting.font_name,
            formatting.font_size,
        )

        _set_run_rtl(run)

    run = paragraph.add_run(text)

    run.bold = formatting.bold
    run.italic = formatting.italic

    _set_run_font(
        run,
        formatting.font_name,
        formatting.font_size,
    )

    if formatting.rtl:
        _set_run_rtl(run)


def generate_docx(
    title: str,
    segments: list[dict[str, Any]],
    output_path: str | Path,
    watermark_path: Optional[Path] = None,
    template_id: str | None = None,
    language: str | None = None,
) -> Path:
    """
    Generate a deterministic editable DOCX document.

    Parameters
    ----------
    title:
        Document title.

    segments:
        Ordered segments containing original_text and selected_type.

    output_path:
        Destination path for the generated DOCX.

    Returns
    -------
    Path:
        The saved DOCX file path.
    """

    output_path = Path(output_path)

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    doc = Document()

    template = get_template(template_id) if template_id else None
    rtl = (template.direction == "rtl") if template is not None else ((language or "ar").lower() == "ar")
    default_font = "Arial"
    if template is not None:
        # infer default font from template formatting if present
        for v in template.formatting.values():
            if isinstance(v, dict) and v.get("font_name"):
                default_font = v["font_name"]
                break
    if default_font == "Arial" and (language or "").lower() in ("fr", "en") and template is None:
        default_font = "Calibri"

    # Configure document defaults.
    styles = doc.styles

    normal_style = styles["Normal"]

    normal_style.font.name = default_font
    normal_style.font.size = Pt(14)

    # Page layout from template
    from docx.shared import Cm
    section = doc.sections[0]
    layout = (template.page_layout if template is not None else {}) or {}
    section.top_margin = Cm(layout.get("margin_top_cm", 2.5))
    section.bottom_margin = Cm(layout.get("margin_bottom_cm", 2.5))
    section.left_margin = Cm(layout.get("margin_left_cm", 2.5))
    section.right_margin = Cm(layout.get("margin_right_cm", 2.5))

    # Document title.
    if title:
        title_paragraph = doc.add_paragraph()

        title_paragraph.alignment = (
            WD_ALIGN_PARAGRAPH.CENTER
        )

        if rtl:
            _set_paragraph_rtl(title_paragraph)

        title_run = title_paragraph.add_run(title)

        title_run.bold = True
        title_run.font.size = Pt(24)

        _set_run_font(
            title_run,
            default_font,
            24,
        )

        if rtl:
            _set_run_rtl(title_run)

    # Avoid duplicating the document title when the first segment
    # already contains the same title.
    title_added = bool(title)

    for segment in segments:
        segment_type = segment.get("selected_type")
        segment_text = segment.get("original_text", "").strip()

        if (
            title_added
            and segment_type == "title"
            and segment_text == title.strip()
        ):
            title_added = False
            continue

        _add_segment(
            doc,
            segment,
            template_id=template_id,
            language=language,
        )

    # Add watermark if provided
    if watermark_path and watermark_path.exists():
        _add_watermark(doc, watermark_path)

    # Save the document.
    doc.save(output_path)

    return output_path