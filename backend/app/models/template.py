import uuid
from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    JSON,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Template(Base):
    __tablename__ = "templates"

    id: Mapped[str] = mapped_column(
        String(100),
        primary_key=True,
    )

    user_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )

    source: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="built_in",
        server_default="built_in",
    )

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    supported_languages: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    supported_subjects: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    document_type: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    direction: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
        default="rtl",
        server_default="rtl",
    )

    structure: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    segment_types: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    formatting: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
        default=dict,
    )

    page_layout: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
        default=dict,
    )

    ai_instructions: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    watermark: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    original_filename: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    mime_type: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        onupdate=func.now(),
        nullable=True,
    )
