"""The review-notes form (`reviewForm`) in DOCX: page 2 of a document, after the cover and before the document control (render.mjs reviewForm)."""
from __future__ import annotations
import theme as theme_mod
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt
from docx_text import LOCALE, add_script_runs, set_para_bidi

ROW_MM = 15.4  # the shortest a body row prints, so the table fills the page as the PDF's does (render.mjs `.rf-form{flex:1}`); a row grows only when its text needs more
DEFAULT_WIDTHS = [4.5, 10, 12.5, 36.5, 10, 26.5]
TEXT_MM = 182.0  # the body's text width


def review_shown(data: dict) -> bool:
    f = data.get('reviewForm')
    return isinstance(f, dict) and isinstance(f.get('columns'), list) and 'review' not in ((data.get('layout') or {}).get('hide') or [])


def _para(host, text, font, roles, size, color, bold=False, align=None, first=False, after=0):
    p = host.paragraphs[0] if first else host.add_paragraph()
    set_para_bidi(p)
    pf = p.paragraph_format
    pf.space_before = Pt(0)
    pf.space_after = Pt(after)
    if align is not None:
        p.alignment = align
    add_script_runs(p, text, font, bold=bold)
    for r in p.runs:
        r.font.size = Pt(size)
        r.font.color.rgb = theme_mod.rgb(roles[color])
    return p


def _box(paragraph, roles):
    """An empty tick box: two no-break spaces in a bordered run (a glyph such as ☐ is not in the house face, and Word would borrow another face)."""
    run = paragraph.add_run('  ')
    rPr = run._element.get_or_add_rPr()
    bdr = OxmlElement('w:bdr')
    for k, v in (('val', 'single'), ('sz', '8'), ('space', '0'), ('color', roles['ink-soft'].lstrip('#').upper())):
        bdr.set(qn(f'w:{k}'), v)
    rPr.append(bdr)
    run.font.size = Pt(theme_mod.SIZES['table'])
    return run


def _edges(cell, roles, bottom=False, strong=False, gold=False):
    """Light rules: the divider between columns on both sides (a bidi table reads left and right the same either way) and the rule below."""
    for e in ('left', 'right'):
        theme_mod.set_cell_border(cell, e, roles['gold-rule'] if gold else roles['rule-strong'], 10 if gold else 4)
    if bottom:
        theme_mod.set_cell_border(cell, 'bottom', roles['muted'] if strong else roles['rule-strong'], 10 if strong else 4)


def _no_borders(table):
    tblPr = table._tbl.tblPr
    b = OxmlElement('w:tblBorders')
    for e in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        el = OxmlElement(f'w:{e}')
        el.set(qn('w:val'), 'nil')
        b.append(el)
    old = tblPr.find(qn('w:tblBorders'))
    if old is not None:
        tblPr.remove(old)
    tblPr.insert_element_before(b, 'w:shd', 'w:tblLayout', 'w:tblCellMar', 'w:tblLook', 'w:tblCaption', 'w:tblDescription', 'w:tblPrChange')


def _row(row, mm, header=False):
    trPr = row._tr.get_or_add_trPr()
    h = OxmlElement('w:trHeight')
    h.set(qn('w:val'), str(int(mm * 56.7)))
    h.set(qn('w:hRule'), 'atLeast')
    trPr.append(h)
    trPr.append(OxmlElement('w:tblHeader') if header else OxmlElement('w:cantSplit'))


def _table(document, rows, cols):
    t = document.add_table(rows=rows, cols=cols)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    if LOCALE == 'ar':
        t._tbl.tblPr.get_or_add_bidiVisual()
    _no_borders(t)
    return t


def add_review_form(document, data: dict, font: str, roles: dict, counters: dict):
    """Prints the form and returns its last paragraph; the caller starts the next part on a new page after it."""
    f = data['reviewForm']
    F = theme_mod.faces(font)
    S = theme_mod.SIZES
    # title with the gold rule, then the reviewer and date lines
    t = _para(document, f.get('title', ''), F['display'], roles, S['h1'], 'navy', bold=True, after=2)
    t.paragraph_format.keep_with_next = True
    bd = OxmlElement('w:pBdr')
    bt = OxmlElement('w:bottom')
    for k, v in (('val', 'single'), ('sz', '10'), ('space', '4'), ('color', roles['gold-rule'].lstrip('#').upper())):
        bt.set(qn(f'w:{k}'), v)
    bd.append(bt)
    t._p.get_or_add_pPr().append(bd)
    _para(document, f"{f.get('reviewer', '')}  ____________________        {f.get('date', '')}  ______________", font, roles, S['table'], 'muted', after=5)
    # the steps: one borderless row, a hairline between them
    steps = f.get('steps') or []
    if steps:
        st = _table(document, 1, len(steps))
        for i, s in enumerate(steps):
            c = st.cell(0, i)
            c.width = Mm(TEXT_MM / len(steps))
            _para(c, f"{i + 1} {s.get('title', '')}", F['display'], roles, S['table'], 'gold' if s.get('company') else 'navy', bold=True, first=True)
            _para(c, s.get('text', ''), font, roles, S['table'], 'ink')
            if s.get('chip'):
                _para(c, s['chip'], font, roles, S['table'], 'navy', bold=True)
            theme_mod.set_cell_border(c, 'bottom', roles['rule'], 4)
            if i:
                for e in ('left', 'right'):
                    theme_mod.set_cell_border(c, e, roles['rule'], 4)
        gap = document.add_paragraph()
        gap.paragraph_format.space_before = gap.paragraph_format.space_after = Pt(0)
        gap.paragraph_format.line_spacing = Pt(6)
    # the form: owner bands, headings, empty numbered rows
    cols = f.get('columns') or []
    widths = f.get('colWidths') if isinstance(f.get('colWidths'), list) and len(f['colWidths']) == len(cols) else (DEFAULT_WIDTHS if len(cols) == len(DEFAULT_WIDTHS) else [100 / max(len(cols), 1)] * len(cols))
    n = max(1, min(40, int(f.get('rows') or 12)))
    types = f.get('types') or []
    last = len(cols) - 1
    tb = _table(document, 2 + n, len(cols))
    for row in tb.rows:
        for i, w in enumerate(widths):
            row.cells[i].width = Mm(TEXT_MM * float(w) / 100)
    bands = f.get('bands') or {}
    band_rev = tb.cell(0, 0).merge(tb.cell(0, last - 1))
    for cell, key, fill, tone in ((band_rev, 'reviewer', roles['primary-100'], 'navy'), (tb.cell(0, last), 'company', roles['gold-wash'], 'gold')):
        _para(cell, bands.get(key, ''), F['display'], roles, S['table'], tone, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, first=True)
        theme_mod.set_cell_shading(cell, fill)
        cell.vertical_alignment = 1
    _edges(tb.cell(0, last), roles, gold=True)
    _row(tb.rows[0], 6.5)
    for i, c in enumerate(cols):
        cell = tb.cell(1, i)
        co = i == last
        _para(cell, c, F['display'], roles, S['table'], 'gold' if co else 'navy', bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, first=True)
        theme_mod.set_cell_border(cell, 'bottom', roles['gold-rule'] if co else roles['navy'], 10)
        _edges(cell, roles, gold=co)
        cell.vertical_alignment = 1
    _row(tb.rows[1], 9, header=True)
    for r in range(n):
        row = tb.rows[2 + r]
        _row(row, ROW_MM)
        for i in range(len(cols)):
            cell = row.cells[i]
            if i == 0:
                _para(cell, str(r + 1), F['display'], roles, S['table'], 'gold', bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, first=True)
                cell.vertical_alignment = 1
            elif i == last - 1 and types:
                for k, word in enumerate(types):
                    p = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
                    set_para_bidi(p)
                    p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(0)
                    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY  # Arabic lines are tall: three of them must fit a row
                    p.paragraph_format.line_spacing = Pt(13)
                    _box(p, roles)
                    before = len(p.runs)
                    add_script_runs(p, ' ' + word, font)
                    for run in p.runs[before:]:
                        run.font.size = Pt(S['table'])
                        run.font.color.rgb = theme_mod.rgb(roles['ink-soft'])
                cell.vertical_alignment = 1
            if i == last:
                theme_mod.set_cell_shading(cell, roles['gold-wash'])
            _edges(cell, roles, bottom=True, strong=(r == n - 1), gold=(i == last))
    counters['review_form'] = 1
    foot = f.get('foot') or {}
    fp = _para(document, f"{foot.get('more', '')}        {foot.get('page', '')} ______ {foot.get('of', '')} ______", font, roles, S['table'], 'muted')
    fp.paragraph_format.space_before = Pt(3)
    return fp
