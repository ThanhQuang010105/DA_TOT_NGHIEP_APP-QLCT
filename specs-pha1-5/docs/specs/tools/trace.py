#!/usr/bin/env python3
"""Đối chiếu mã giữa các file spec. Dùng: python3 tools/trace.py [thư mục specs]
In: (1) mã được nhắc nhưng chưa được định nghĩa, (2) số lượng mã theo tính năng, (3) mục thiếu trong F01-F07.
Một mã "được định nghĩa" khi xuất hiện ở đầu một dòng bảng: `| MÃ |` (hoặc `| MÃ-a..b |`), hoặc trong tiêu đề (dòng bắt đầu bằng #)."""
import re, sys, glob, os
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..')
files = sorted(glob.glob(os.path.join(root, '*.md')) + glob.glob(os.path.join(root, 'features', '*.md')))
CODE = re.compile(r'\b(DEC-\d+|PRP-\d+|OQ-\d+|REQ-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d+|BR-F\d\d-\d+|AC-[A-Z0-9]+-\d+|TC-[A-Z0-9]+-\d+|SCR-\d+)\b')
defined, referenced = set(), {}
for f in files:
    for n, line in enumerate(open(f, encoding='utf-8'), 1):
        for m in CODE.finditer(line):
            referenced.setdefault(m.group(1), []).append((os.path.basename(f), n))
        if line.startswith('|'):
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            first = cells[0] if cells else ''
            for m in CODE.finditer(first):
                defined.add(m.group(1))
            # dải mã: TC-F01-21..28 hoặc "TC-F01-01 đến 05"
            for a, b in re.findall(r'((?:TC|AC|BR|REQ)-[A-Z0-9]+-)(\d+)\s*(?:\.\.|đến|–|-)\s*(\d+)', first) and []:
                pass
        elif re.match(r'\s*(?:[-*]|\d+\.)?\s*\*\*(?:REQ|AC|TC|BR)-', line):   # dòng định nghĩa dạng "- **REQ-X-nn** ..."
            for m in CODE.finditer(line.split('**')[1] if line.count('**') >= 2 else ''):
                defined.add(m.group(1))
        elif line.startswith('#') or line.startswith('###'):
            for m in CODE.finditer(line):
                defined.add(m.group(1))
# mở rộng dải "X-nn..mm" trong ô đầu
for f in files:
    for line in open(f, encoding='utf-8'):
        if line.startswith('|'):
            first = line.strip().strip('|').split('|')[0]
            for pre, a, b in re.findall(r'([A-Z]+-[A-Z0-9]+-)(\d+)\s*(?:\.\.|–)\s*(?:[A-Z]+-[A-Z0-9]+-)?(\d+)', first):
                w = len(a)
                for i in range(int(a), int(b) + 1):
                    defined.add(f'{pre}{i:0{w}d}')
# SCR được định nghĩa khi nằm trong tiêu đề hoặc cột "Mã" của bảng; tiêu đề dạng "SCR-20 Quản lý" đã bắt ở trên.
undefined = sorted(c for c in referenced if c not in defined)
print('== Mã được nhắc nhưng chưa định nghĩa ==')
for c in undefined:
    where = ', '.join(f'{f}:{n}' for f, n in referenced[c][:3])
    print(f'  {c}  ({len(referenced[c])} lần; {where})')
print(f'  tổng: {len(undefined)}')
print('\n== Mục thiếu trong F01..F07 (14 mục) ==')
for f in sorted(glob.glob(os.path.join(root, 'features', 'F0*.md'))):
    secs = [int(m.group(1)) for l in open(f, encoding='utf-8') for m in [re.match(r'## (\d+)\.', l)] if m]
    miss = [i for i in range(1, 15) if i not in secs]
    print(f'  {os.path.basename(f)}: {"đủ 14 mục" if not miss else "thiếu mục " + str(miss)}')
print('\n== Số lượng mã theo tính năng ==')
for f in sorted(glob.glob(os.path.join(root, 'features', 'F0*.md'))):
    t = open(f, encoding='utf-8').read(); k = os.path.basename(f)[:3]
    cnt = lambda p: len(set(re.findall(p + k + r'-\d+', t)))
    print(f'  {k}: REQ {cnt("REQ-")} BR {cnt("BR-")} AC {cnt("AC-")} TC {cnt("TC-")} SCR {len(set(re.findall(r"SCR-\d+", t)))}')
