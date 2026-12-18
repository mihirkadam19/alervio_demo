"""Extract text lines from a PDF, keeping the font size of each line.

Font size is what lets the chunker tell recipe titles apart from body text.
"""

from __future__ import annotations

import io
import re
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import BinaryIO, Optional, Union

import pdfplumber

PdfInput = Union[str, Path, bytes, BinaryIO]

PAGE_NUMBER_RE = re.compile(r"^(page\s*)?\d{1,4}(\s*(of|/)\s*\d{1,4})?$", re.I)
# Lines this close to the top/bottom edge (fraction of page height) may be headers/footers.
EDGE_BAND = 0.08


@dataclass
class Line:
    text: str
    size: float  # most common font size in the line, rounded to 0.5pt
    bold: bool
    page: int  # 1-based
    y: float  # top of the line as a fraction of page height (0 = top)


@dataclass
class PdfText:
    lines: list[Line]
    title: Optional[str]  # from the PDF metadata, if any
    page_count: int


def load_pdf_lines(pdf: PdfInput) -> PdfText:
    """Read every text line of the PDF, dropping page numbers and repeated headers/footers."""
    if isinstance(pdf, (bytes, bytearray)):
        pdf = io.BytesIO(pdf)

    lines: list[Line] = []
    with pdfplumber.open(pdf) as doc:
        meta_title = (doc.metadata or {}).get("Title")
        page_count = len(doc.pages)
        for page_no, page in enumerate(doc.pages, start=1):
            for raw in page.extract_text_lines(return_chars=True, strip=True):
                text = " ".join(raw["text"].split())
                chars = [c for c in raw["chars"] if c["text"].strip()]
                if not text or not chars:
                    continue
                sizes = Counter(round(float(c["size"]) * 2) / 2 for c in chars)
                bold = 2 * sum("bold" in (c.get("fontname") or "").lower() for c in chars) > len(chars)
                y = float(raw["top"]) / float(page.height or 1)
                lines.append(Line(text, sizes.most_common(1)[0][0], bold, page_no, y))

    title = meta_title.strip() if isinstance(meta_title, str) and meta_title.strip() else None
    return PdfText(_drop_page_furniture(lines, page_count), title, page_count)


def _drop_page_furniture(lines: list[Line], page_count: int) -> list[Line]:
    """Remove page numbers, and running headers/footers repeated at the page edges."""
    at_edge = lambda l: l.y < EDGE_BAND or l.y > 1 - EDGE_BAND  # noqa: E731
    lines = [l for l in lines if not (PAGE_NUMBER_RE.match(l.text) and at_edge(l))]
    if page_count < 3:
        return lines

    # Ignore digits so "My Cookbook 12" and "My Cookbook 13" count as the same footer.
    key = lambda l: re.sub(r"\d+", "#", l.text)  # noqa: E731
    pages_by_text: dict[str, set[int]] = defaultdict(set)
    for l in lines:
        if at_edge(l):
            pages_by_text[key(l)].add(l.page)
    repeated = {t for t, pages in pages_by_text.items() if len(pages) >= max(3, page_count * 0.5)}
    return [l for l in lines if not (key(l) in repeated and at_edge(l))]
