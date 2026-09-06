"""按 sidebar 结构重建 PDF 书签。
层级：L1 sidebar 分组 → L2 页面 → L3 h2 → L4 h3
页码通过扫描 PDF 页面文本定位，不依赖 PDF 原有书签。"""
import json
import glob
import re
import sys
from pypdf import PdfReader

SIDEBAR_JSON = 'dist/pdfs/sidebar.json'
DOCS_DIR = 'docs'


def strip_md(s: str) -> str:
    s = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', s)
    s = re.sub(r'`([^`]*)`', r'\1', s)
    s = re.sub(r'\*\*([^*]*)\*\*', r'\1', s)
    s = re.sub(r'[#>*~]', '', s).strip()
    return s


def md_headings(route: str):
    """从 md 文件提取 h2→h3 层级结构。"""
    path = f'{DOCS_DIR}/{route.lstrip("/")}.md'
    try:
        lines = open(path, encoding='utf-8').read().splitlines()
    except OSError:
        return []
    out, cur = [], None
    for line in lines:
        m = re.match(r'^(#{2,3})\s+(.*)$', line)
        if not m:
            continue
        level, title = len(m.group(1)), strip_md(m.group(2))
        if not title:
            continue
        if level == 2:
            cur = [title, []]
            out.append(cur)
        elif level == 3 and cur is not None:
            cur[1].append(title)
    return out


sidebar = json.load(open(SIDEBAR_JSON, encoding='utf-8'))
pdf_path = sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob('dist/pdfs/vitepress-*.pdf'))[-1]
reader = PdfReader(pdf_path)
total_pages = len(reader.pages)

# ---- 预读每页文本 ----
_text_cache = {}


def page_text(i):
    if i not in _text_cache:
        _text_cache[i] = reader.pages[i].extract_text() or ''
    return _text_cache[i]


def find_page(title, start=0, end=None):
    """在 [start, end) 范围内找第一行包含 title 的页。"""
    end = min(end or total_pages, total_pages)
    for i in range(max(0, start), end):
        if title in page_text(i):
            return i
    return start


cursor = 0


def alloc_page(title, lo=None):
    """搜索 title 所在页并推进游标。"""
    global cursor
    start = max(cursor, lo or 0)
    p = find_page(title, start)
    cursor = p + 1
    return p


def build_page_node(title, page_start, page_end):
    """为单个页面创建节点：[title, page, [h2 children]]。
    h2 children 的格式：[h2_title, h2_page, [[h3_title, h3_page]]]"""
    page = find_page(title, page_start, page_end)
    headings = md_headings(title if title.startswith('/') else f'/{title}')
    # 从 route 重新解析（需要 route 而非 title）
    return page


def build_headings(route, page_start, page_end):
    """提取页面的 h2/h3，返回 L3 节点列表。"""
    children = []
    for h2, h3s in md_headings(route):
        p2 = find_page(h2, page_start, page_end)
        kids = [[h3, find_page(h3, p2, page_end)] for h3 in h3s]
        children.append([h2, p2, kids])
    return children


# ---- 按 sidebar 遍历 ----
new_outline = []

for group in sidebar:
    gtitle = group['text']

    if 'link' in group:
        # 独立页面分组（如 "关于"）→ L1 分组, L2 页面, L3 h2
        route = group['link'].split('#')[0]
        gpage = alloc_page(gtitle)
        children = build_headings(route, gpage, total_pages)
        new_outline.append([gtitle, gpage, children])
    else:
        items = group.get('items', [])

        # 收集去重路由
        routes, seen = [], set()
        for sub in items:
            r = (sub.get('link') or '').split('#')[0]
            if r not in seen:
                seen.add(r)
                routes.append(r)

        if len(routes) == 1 and len(items) > 1:
            # 单页面 + 锚点项（如 "性能说明"）
            # L1 分组 → L2 页面 → L3 锚点项
            gpage = alloc_page(gtitle)
            page_children = []
            for sub in items:
                link = sub.get('link') or ''
                dest = find_page(sub['text'], gpage, total_pages) if '#' in link else gpage
                page_children.append([sub['text'], dest, []])
            new_outline.append([gtitle, gpage, page_children])
        else:
            # 多页面分组（如 "架构说明"）
            # L1 分组 → L2 页面 → L3 h2
            page_children = []
            seen_routes = set()
            for sub in items:
                route = (sub.get('link') or '').split('#')[0]
                if route in seen_routes:
                    continue
                seen_routes.add(route)
                sub_page = alloc_page(sub['text'])
                headings = build_headings(route, sub_page, total_pages)
                page_children.append([sub['text'], sub_page, headings])
            if page_children:
                new_outline.append([gtitle, page_children[0][1], page_children])

json.dump(new_outline, open('dist/pdfs/outline.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(f'outline dumped: dist/pdfs/outline.json ({total_pages} pages)')
for n in new_outline:
    print(f'  L1 {n[0]} (page {n[1] + 1})')
    for c in n[2]:
        print(f'    L2 {c[0]} (page {c[1] + 1})')
        for s in c[2][:10]:
            print(f'      L3 {s[0]} (page {s[1] + 1})')
            for h in s[2][:8]:
                print(f'        L4 {h[0]} (page {h[1] + 1})')
