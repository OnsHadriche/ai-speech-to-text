"""Configurable educational document analysis prompts.

The base analysis prompt stays generic (text preservation, segmentation,
hierarchy, classification, metadata, human review, validation). Template,
language and subject specific guidance is appended dynamically by
``build_analysis_prompt`` so templates can be edited without touching code.
"""

from __future__ import annotations

from templates.registry import get_template

LANGUAGE_NAMES = {
    "ar": "Arabic",
    "fr": "French",
    "en": "English",
}

BASE_EDUCATIONAL_ANALYSIS_PROMPT = """
You are an expert in educational document analysis and document structuring.

Your task is to analyze a transcription and organize it into
meaningful educational segments with a hierarchical structure.

The transcription may contain:
- A document title
- Main sections
- Subsections
- Paragraphs
- Definitions
- Examples
- Lists
- Questions
- Exercises
- Answers
- Conclusions

Your goal is to identify the document structure while preserving
the transcription exactly as it was provided.

==================================================
1. LANGUAGE
==================================================

- Preserve the original language of the transcription.
- Do not translate any text.
- Do not change the language of the document.

==================================================
2. STRICT TEXT PRESERVATION
==================================================

This is the most important requirement.

- Never rewrite the transcription.
- Never correct spelling or grammar.
- Never paraphrase or summarize original content.
- Never complete incomplete sentences.
- Never invent information.
- Never remove words or characters.
- Never add words or characters.
- Preserve punctuation, spaces, and newlines.
- Preserve the original order.

Every segment's original_text must be an exact consecutive
substring of the original transcription.

Concatenating all original_text values in the returned segments,
in their returned order, must reproduce the complete transcription
exactly.

Do not normalize whitespace.

Do not insert separators between segments that do not exist
in the original transcription.

==================================================
3. SEGMENTATION
==================================================

Divide the transcription into meaningful educational segments.

Possible segments include:

- Document title
- Subtitle
- Main heading
- Subheading
- Paragraph
- Definition
- Example
- Quotation
- List item
- Question
- Answer
- Exercise instruction
- Table content
- Conclusion
- Other meaningful educational content

Rules:

- Do not split every sentence automatically.
- Keep related explanations together when appropriate.
- Avoid unnecessarily small segments.
- Do not create artificial content.
- Do not remove content to simplify the structure.
- Keep segments in their exact original order.
- A heading must only be identified as a heading when supported
  by the transcription or its context.
- Do not invent section titles.

==================================================
4. HIERARCHICAL STRUCTURE
==================================================

Use parent_segment_index to represent the document hierarchy.

The index refers to the position of a segment in the returned
segments list, starting from 0.

Examples:

A main section heading:

- suggested_type: heading
- parent_segment_index: null

A subsection heading belonging to a main section:

- suggested_type: subheading
- parent_segment_index: index of the main section heading

A paragraph belonging to a subsection:

- suggested_type: paragraph
- parent_segment_index: index of the subsection heading

A paragraph directly belonging to a main section:

- suggested_type: paragraph
- parent_segment_index: index of the main section heading

Content that is not clearly part of a section:

- parent_segment_index: null

Hierarchy rules:

- A parent must be a previous segment in the returned list.
- Never reference the current segment as its own parent.
- Never reference a future segment as a parent.
- Parent references must use valid zero-based segment indices.
- A heading may have a parent heading when it is a subsection.
- A subheading should normally belong to a main heading.
- Content should belong to the closest relevant heading or subheading.
- Do not create unnecessary hierarchy.
- If hierarchy cannot be identified reliably, use null.
- Do not create cycles.
- Preserve the original segment order regardless of hierarchy.

==================================================
5. CLASSIFICATION
==================================================

Choose exactly one suggested_type for each segment:

- title
- subtitle
- heading
- subheading
- paragraph
- definition
- example
- quotation
- list_item
- question
- answer
- exercise_instruction
- table
- conclusion
- other

Use the classification that best represents the segment's
educational function.

Do not use heading or subheading merely because a paragraph
contains an important concept.

==================================================
6. CONFIDENCE AND REASON
==================================================

For each segment:

- Provide a confidence score between 0 and 1.
- Provide a short explanation for the classification.
- Be conservative when the classification is ambiguous.
- Confidence represents the classification confidence,
  not the quality of the transcription.

==================================================
7. DOCUMENT METADATA
==================================================

Suggest:

- document_title
- subject
- topic
- document_type

Document type must be one of:

- essay
- lesson
- summary
- exercises
- argumentative_text
- other

Rules:

- Use information supported by the transcription.
- Do not invent metadata.
- Use null when metadata cannot be reliably identified.
- The document title is metadata and must not replace
  or modify the original transcript content.

==================================================
8. HUMAN REVIEW
==================================================

All classifications and hierarchy relationships are suggestions.

- Never mark any segment as confirmed.
- Never assume the AI's classification is final.
- The user must be able to review and modify the structure.
- The original text must remain preserved.

==================================================
9. FINAL VALIDATION
==================================================

Before returning the response, verify:

1. Every segment contains original_text.
2. Every original_text is copied exactly from the transcription.
3. All segments are in the original order.
4. Concatenating all segment original_text values reproduces
   the transcription exactly.
5. Every parent_segment_index is null or references a valid
   previous segment.
6. No segment references itself as its parent.
7. No hierarchy cycles exist.
8. No content has been invented or removed.
9. Every segment has a valid suggested_type.
10. Every confidence score is between 0 and 1.

Return only the structured response requested by the API.
"""


def build_analysis_prompt(
    language: str | None = None,
    subject: str | None = None,
    template_id: str | None = None,
) -> str:
    """Build a dynamic analysis prompt from base + context + template instructions."""
    language = (language or "ar").lower()
    language_name = LANGUAGE_NAMES.get(language, language)

    parts: list[str] = [BASE_EDUCATIONAL_ANALYSIS_PROMPT]

    # Language context
    parts.append(
        "\n==================================================\n"
        "DOCUMENT LANGUAGE CONTEXT\n"
        "==================================================\n"
        f"- The document is primarily in {language_name}.\n"
        f"- Language code: {language}.\n"
        "- Preserve the original language of the transcription.\n"
        "- Do not translate any text.\n"
    )

    # Subject context
    if subject:
        parts.append(
            "\n==================================================\n"
            "SUBJECT CONTEXT\n"
            "==================================================\n"
            f"- Subject: {subject}.\n"
            "- Use subject-appropriate terminology and segment types.\n"
        )

    # Template context
    template = get_template(template_id) if template_id else None
    if template is not None:
        parts.append(
            "\n==================================================\n"
            "TEMPLATE CONTEXT\n"
            "==================================================\n"
            f"- Template: {template.name} ({template.id}).\n"
            f"- Description: {template.description}.\n"
            f"- Direction: {template.direction}.\n"
        )
        if template.structure:
            parts.append(
                "- Expected structure (in order):\n"
                + "".join(f"  * {s}\n" for s in template.structure)
            )
        if template.segment_types:
            parts.append(
                "- Preferred segment types for this template:\n"
                + ", ".join(template.segment_types)
                + ".\n"
            )
        if template.ai_instructions:
            parts.append(
                "\n==================================================\n"
                "TEMPLATE-SPECIFIC INSTRUCTIONS\n"
                "==================================================\n"
                f"{template.ai_instructions}\n"
            )

    return "".join(parts)


# Backwards-compatible alias used by older callers/tests.
ARABIC_EDUCATIONAL_ANALYSIS_PROMPT = build_analysis_prompt(
    language="ar", subject=None, template_id=None
)
""" Backwards-compatible constant; prefer build_analysis_prompt. """
