# SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
# SPDX-License-Identifier: GPL-3.0-or-later
"""Small Word, Markdown and plain text files with the same book in them, for smoke.py."""
import zipfile, textwrap
LONG = 'Nessuno ringrazia un mestolo, e nessuno dimentica dove sta appeso, accanto alla finestra della cucina. ' * 7
def write(folder):
    W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'; r = lambda t, p='': f'<w:r><w:rPr>{p}</w:rPr><w:t xml:space="preserve">{t}</w:t></w:r>'; p = lambda x, s='': f'<w:p>{f"<w:pPr><w:pStyle w:val=%s/></w:pPr>" % (chr(34) + s + chr(34)) if s else ""}{x}</w:p>'
    body = p(r('Primo'), 'Titolo1') + p(r('Il ') + r('mestolo', '<w:i/>') + r(' è ') + r('forte', '<w:b/>') + r(' davvero', '<w:b w:val="0"/>') + '<w:del><w:r><w:delText>via</w:delText></w:r></w:del>') + p('') + ''.join(p(r(LONG)) for _ in range(12)) + p(r('Una voce'), 'Elenco') + p(r('Sotto'), 'Titolo2') + p(r(LONG)) + p(r('Secondo'), 'Titolo1') + p(r(LONG))
    styles = f'<?xml version="1.0" encoding="UTF-8"?><w:styles {W}><w:style w:styleId="Titolo1"><w:name w:val="heading 1"/></w:style><w:style w:styleId="Titolo2"><w:name w:val="heading 2"/></w:style><w:style w:styleId="Elenco"><w:name w:val="List Paragraph"/></w:style></w:styles>'
    with zipfile.ZipFile(folder + '/libro.docx', 'w', zipfile.ZIP_DEFLATED) as z: z.writestr('word/document.xml', f'<?xml version="1.0" encoding="UTF-8"?><w:document {W}><w:body>{body}</w:body></w:document>'); z.writestr('word/styles.xml', styles)
    open(folder + '/libro.md', 'w', encoding='utf-8').write('# Primo\n\nIl *mestolo* è **forte** davvero,\nanche a capo. snake_case_resta\n\n' + '\n\n'.join([LONG] * 12) + '\n\n- Una voce\n\n> Citata\n\n## Sotto\n\n' + LONG + '\n\n# Secondo\n\n' + LONG + '\n')
    open(folder + '/libro.txt', 'w', encoding='cp1252').write('Capitolo 1\n\n' + '\n\n'.join(textwrap.fill('Perché ' + LONG, 70) for _ in range(12)) + '\n\nCapitolo 2\n\n' + textwrap.fill(LONG, 70) + '\n')
    return folder
