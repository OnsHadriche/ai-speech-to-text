# Project Context: AI Speech-to-Document Studio

## Project Vision
An AI-powered application that transforms voice recordings into professionally structured and formatted Word documents (.docx).

The target users may not know how to use Microsoft Word, organize content, apply formatting, or manage page layouts. The application handles these tasks automatically.

**Core principle: Users speak their content; AI creates the document.**

## Core Workflow
1. Select language.
2. Select subject (Arabic, Mathematics, Science, Physics, History, etc.).
3. Select a document template (Exam, Lesson, Summary, Exercises, etc.).
4. Record or upload audio.
5. Convert speech into text.
6. Analyze and structure the transcript using the selected subject and template.
7. Generate a formatted Word document.

## AI Agent Responsibilities
- Understand the selected language, subject, and template.
- Analyze and organize the transcript.
- Identify titles, sections, questions, definitions, examples, formulas, and tables.
- Preserve the user's original meaning and information.
- Apply template-specific formatting and page layout.
- Support Arabic RTL and French/English LTR.
- Generate professional DOCX documents.

## Subject Intelligence

### Arabic — Exam Template
Recognize exam sections, instructions, questions, and exercises. Apply Arabic RTL formatting, numbering, headings, and appropriate page layout.

### Mathematics — Chapter Summary
Recognize mathematical formulas, equations, definitions, explanations, and examples. Organize them into a structured educational summary.

Different subjects require different content analysis and formatting strategies.

## Template-Driven Architecture
Templates must define:
- Document structure and sections.
- Formatting and typography.
- Heading hierarchy.
- Margins, spacing, and page layout.
- Language direction.
- Subject-specific instructions.

Templates must be configurable, not hardcoded into AI prompts.

## Product Requirements
- Multilingual support.
- Multiple educational and professional subjects.
- Extensible template system.
- Accurate transcription and content preservation.
- Human review before final document generation.
- Deterministic DOCX generation.
- Simple interface for non-technical users.

## Development Principles
- Inspect existing code before modifying it.
- Reuse existing architecture and services.
- Avoid unnecessary dependencies and duplicated logic.
- Keep frontend, backend, AI processing, and DOCX generation responsibilities separated.
- Use strict TypeScript and maintainable Python code.
- Implement features incrementally.
- Do not break existing functionality.
- Explain significant architectural decisions before implementing major changes.