"""Split recipe PDFs into retrieval chunks that carry their recipe's name.

Every chunk's text starts with a short header, for example:

    Recipe: Thai Peanut Noodles
    Category: Mains
    Section: Ingredients

    200g rice noodles
    ...

so the embedding of a chunk like "2 tbsp peanut butter" still knows which recipe it
belongs to. The same values are also stored in the chunk's metadata for filtering.

How recipes are found:
- Body text size is the most common font size in the PDF.
- A short line in a noticeably larger font is a heading. A heading followed by
  recipe sections (Ingredients, Instructions, ...) starts a recipe.
- A heading with no text under it (e.g. "Desserts") is a chapter; it becomes the
  Category of the recipes that follow.
- A PDF with no detectable titles is treated as a single recipe.
Pass recipe_name= to skip detection and treat the whole PDF as one named recipe.
"""

from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

from langchain_core.documents import Document

from .pdf_loader import Line, PdfInput, load_pdf_lines

# A heading's font must be at least this much larger than body text.
TITLE_SIZE_RATIO = 1.2
MAX_TITLE_CHARS = 90
OVERVIEW = "Overview"  # text between a recipe's title and its first section

SECTION_ALIASES: dict[str, list[str]] = {
    "Ingredients": ["ingredients", "ingredient list", "you will need", "what you need", "you'll need"],
    "Instructions": [
        "instructions", "directions", "method", "preparation", "steps",
        "how to make it", "procedure", "cooking instructions",
    ],
    "Equipment": ["equipment", "tools"],
    "Notes": [
        "notes", "note", "tips", "cook's notes", "chef's notes", "recipe notes",
        "variations", "storage", "make ahead", "serving suggestions",
    ],
    "Nutrition": ["nutrition", "nutrition facts", "nutrition information", "nutritional information"],
}
_SECTION_LOOKUP = {alias: name for name, aliases in SECTION_ALIASES.items() for alias in aliases}


def section_of(text: str) -> Optional[str]:
    """Return the canonical section name if the line is a section header like 'Ingredients:'."""
    key = re.sub(r"[\s:.\-–—]+$", "", text.strip().lower().replace("’", "'"))
    return _SECTION_LOOKUP.get(key)


@dataclass
class _Segment:
    title: Optional[str]
    title_size: float
    page: int
    sections: list[tuple[str, list[Line]]] = field(default_factory=lambda: [(OVERVIEW, [])])
    has_structure: bool = False  # saw at least one recipe section header

    def add(self, line: Line) -> None:
        self.sections[-1][1].append(line)

    @property
    def has_content(self) -> bool:
        return self.has_structure or any(lines for _, lines in self.sections)


def _body_size(lines: list[Line]) -> float:
    weights: Counter[float] = Counter()
    for l in lines:
        weights[l.size] += len(l.text)
    return weights.most_common(1)[0][0]


def _segment(lines: list[Line], detect_titles: bool) -> list[_Segment]:
    body = _body_size(lines)
    segments = [_Segment(None, 0.0, lines[0].page)]

    for line in lines:
        seg = segments[-1]
        if (sec := section_of(line.text)) is not None:
            seg.sections.append((sec, []))
            seg.has_structure = True
            continue

        is_heading = (
            detect_titles
            and line.size >= body * TITLE_SIZE_RATIO
            and len(line.text) <= MAX_TITLE_CHARS
        )
        if not is_heading:
            seg.add(line)
        elif seg.title and not seg.has_content and line.page == seg.page and abs(line.size - seg.title_size) < 0.6:
            seg.title += " " + line.text  # title wrapped onto a second line
        elif seg.has_structure and line.size < seg.title_size - 0.5:
            seg.add(line)  # sub-heading inside a recipe, e.g. "For the sauce"
        else:
            segments.append(_Segment(line.text, line.size, line.page))

    return [s for s in segments if s.title or s.has_content]


def _reflow(lines: list[Line]) -> list[Line]:
    """Join visual lines that wrap mid-sentence back into one line."""
    out: list[Line] = []
    for l in lines:
        prev = out[-1] if out else None
        if prev and not re.search(r"[.!?:;]$", prev.text) and re.match(r"^[a-z(]", l.text):
            out[-1] = Line(prev.text + " " + l.text, prev.size, prev.bold, prev.page, prev.y)
        else:
            out.append(l)
    return out


def _pack(lines: list[Line], size: int, overlap: int) -> list[list[Line]]:
    """Group lines into chunks of at most ~size characters, carrying ~overlap characters over."""
    pieces: list[Line] = []
    for l in lines:  # hard-split any single line longer than a chunk
        for i in range(0, len(l.text), size):
            pieces.append(Line(l.text[i : i + size], l.size, l.bold, l.page, l.y))

    chunks: list[list[Line]] = []
    cur: list[Line] = []
    cur_len = 0
    for p in pieces:
        if cur and cur_len + len(p.text) + 1 > size:
            chunks.append(cur)
            tail: list[Line] = []
            tail_len = 0
            for prev in reversed(cur):
                if tail_len + len(prev.text) + 1 > overlap:
                    break
                tail.insert(0, prev)
                tail_len += len(prev.text) + 1
            if tail_len + len(p.text) + 1 > size:
                tail, tail_len = [], 0
            cur, cur_len = tail, tail_len
        cur.append(p)
        cur_len += len(p.text) + 1
    if cur:
        chunks.append(cur)
    return chunks


def _fallback_name(seg: _Segment, meta_title: Optional[str], source: Optional[str]) -> str:
    """Name for a recipe with no detected title: its first short line, the PDF title, or the file name."""
    overview = seg.sections[0][1]
    if overview and len(overview[0].text) <= MAX_TITLE_CHARS and not overview[0].text.endswith("."):
        return overview.pop(0).text
    if meta_title:
        return meta_title
    return Path(source).stem.replace("_", " ").replace("-", " ").strip() if source else "Untitled recipe"


def chunk_recipe_pdf(
    pdf: PdfInput,
    *,
    source: Optional[str] = None,
    recipe_name: Optional[str] = None,
    chunk_size: int = 1000,
    chunk_overlap: int = 150,
) -> list[Document]:
    """Turn a recipe PDF into LangChain Documents, one or more per recipe section.

    Args:
        pdf: File path, raw bytes, or a binary file object.
        source: Name stored in metadata. Defaults to the file name when a path is given.
        recipe_name: If set, the whole PDF is treated as this one recipe (no title detection).
        chunk_size: Max characters of section text per chunk (the context header is extra).
        chunk_overlap: Characters repeated between consecutive chunks of the same section.

    Raises:
        ValueError: If the PDF has no extractable text (e.g. it is a scanned image).
    """
    if not 0 <= chunk_overlap < chunk_size:
        raise ValueError("chunk_overlap must be >= 0 and smaller than chunk_size")
    if source is None and isinstance(pdf, (str, Path)):
        source = Path(pdf).name

    parsed = load_pdf_lines(pdf)
    if not parsed.lines:
        raise ValueError("No extractable text found; the PDF may be a scanned image (OCR is not supported).")

    segments = _segment(parsed.lines, detect_titles=recipe_name is None)
    any_structure = any(s.has_structure for s in segments)
    content_segments = [s for s in segments if s.has_content]

    docs: list[Document] = []
    category: Optional[str] = None
    for seg in segments:
        if seg.title and not seg.has_content:
            category = seg.title  # chapter heading such as "Desserts"
            continue

        if recipe_name is not None:
            is_recipe, name = True, recipe_name
        elif seg.title is None:
            # Untitled text: a recipe only if it is the whole document, otherwise front matter.
            is_recipe = len(content_segments) == 1
            name = _fallback_name(seg, parsed.title, source) if is_recipe else None
        else:
            is_recipe = seg.has_structure or not any_structure
            name = seg.title if is_recipe else None

        header = [f"Recipe: {name}"] if is_recipe else [f"Document: {source or parsed.title or 'PDF'}"]
        if is_recipe and category:
            header.append(f"Category: {category}")

        for section, lines in seg.sections:
            lines = _reflow(lines)
            if not lines:
                continue
            if not is_recipe:
                section = seg.title or "Introduction"
            parts = _pack(lines, chunk_size, chunk_overlap)
            for i, part in enumerate(parts, start=1):
                label = section if len(parts) == 1 else f"{section} (part {i}/{len(parts)})"
                body = "\n".join(l.text for l in part)
                docs.append(
                    Document(
                        page_content="\n".join(header) + f"\nSection: {label}\n\n{body}",
                        metadata={
                            "source": source,
                            "recipe_name": name,
                            "category": category if is_recipe else None,
                            "section": section,
                            "part": i,
                            "parts": len(parts),
                            "page_start": min(l.page for l in part),
                            "page_end": max(l.page for l in part),
                            "chunk_index": len(docs),
                            "text": body,  # chunk text without the context header
                        },
                    )
                )
    return docs
