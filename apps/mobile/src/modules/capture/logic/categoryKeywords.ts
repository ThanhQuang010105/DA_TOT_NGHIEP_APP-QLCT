import { normalizeNameKey } from '@/core/text';
import type { CategoryKind, Id } from '@/core/types';
import type { CaptureCategoryOption } from '../types';

/**
 * Từ điển từ khóa tiếng Việt không dấu ánh xạ tên cửa hàng / nội dung giao dịch sang mã danh mục chuẩn.
 * Được dùng chung cho cả nhánh Ảnh ngoại tuyến (ML Kit + Regex) và nhánh Thông báo ngân hàng (Ý).
 */
interface KeywordRule {
  kind: CategoryKind;
  /** Danh sách mã `code` hoặc tên danh mục tương ứng trong DB (khớp theo thứ tự ưu tiên). */
  targetCodes: readonly string[];
  targetNames: readonly string[];
  keywords: readonly string[];
}

const KEYWORD_RULES: readonly KeywordRule[] = [
  // Chi tiêu
  {
    kind: 'expense',
    targetCodes: ['food_drink', 'food', 'dining'],
    targetNames: ['an uong', 'an sang', 'ca phe'],
    keywords: [
      'highlands', 'phuc long', 'starbucks', 'katinat', 'the coffee house', 'trung nguyen',
      'gong cha', 'tocotoco', 'koi the', 'mixue', 'phe la', 'cheese coffee', 'passio', 'milano',
      'kfc', 'lotteria', 'jollibee', 'mcdonald', 'burger king', 'pizza', 'domino', 'popeyes',
      'texas chicken', 'gogi', 'kichi', 'manwah', 'haidilao', 'hadilao', 'dookki', 'sukiya',
      'pho ', 'bun bo', 'bun cha', 'com tam', 'com van phong', 'banh mi', 'hu tieu', 'mi quang',
      'tra sua', 'ca phe', 'cafe', 'coffee', 'bakery', 'tous les jours', 'paris baguet',
      'quan an', 'nha hang', 'restaurant', 'bistro', 'kitchen', 'lau ', 'nuong', 'an uong',
      'shopeefood', 'grabfood', 'baemin', 'befood', 'gojek food',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['groceries', 'market', 'supermarket'],
    targetNames: ['di cho', 'sieu thi', 'tap hoa', 'an uong'],
    keywords: [
      'winmart', 'vinmart', 'bach hoa xanh', 'co.opmart', 'coopmart', 'coopfood', 'co.opfood',
      'big c', 'go!', 'tops market', 'lotte mart', 'emart', 'aeon', 'mega market', 'mm mega',
      'circle k', 'gs25', 'familymart', '7-eleven', '7eleven', 'ministop', 'bsmart',
      'sieu thi', 'tap hoa', 'cho ', 'rau cu', 'thit ca', 'trai cay',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['transport', 'travel', 'fuel'],
    targetNames: ['di chuyen', 'xang xe', 'giao thong'],
    keywords: [
      'petrolimex', 'pvoil', 'comecco', 'xang dau', 'do xang', 'tram xang', 'ron95', 'ron 95', 'e5',
      'grab', 'be ', 'xanh sm', 'xanhsm', 'mai linh', 'vinasun', 'taxi', 'gojek',
      'vietjet', 'vietnam airlines', 'bamboo airways', 've may bay', 've xe', 'phuong trang',
      'futa', 'thanh buoi', 've tau', 'gui xe', 'bai xe', 'vethu phi', 'vetc', 'epass', 'sua xe', 'rua xe',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['bills_utilities', 'bills', 'utilities'],
    targetNames: ['hoa don', 'tien ich', 'dien nuoc'],
    keywords: [
      'evn', 'dien luc', 'tien dien', 'cap nuoc', 'sawaco', 'tien nuoc',
      'fpt telecom', 'vnpt', 'viettel', 'mobifone', 'vinaphone', 'internet', 'cuoc dien thoai',
      'nap the', 'data 4g', 'truyen hinh', 'tien mang', 'hoa don', 'phi dich vu', 'phi quan ly',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['housing', 'rent', 'home'],
    targetNames: ['nha o', 'tien tro', 'nha cua'],
    keywords: [
      'tien nha', 'tien tro', 'phong tro', 'thue nha', 'chung cu', 'coc nha', 'noi that', 'ikea', 'jysk',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['health', 'medical', 'pharmacy'],
    targetNames: ['suc khoe', 'y te', 'thuoc'],
    keywords: [
      'long chau', 'pharmacity', 'an khang', 'nha thuoc', 'pharmacy', 'benh vien', 'phong kham',
      'nha khoa', 'kham benh', 'xet nghiem', 'tiem chung', 'vnvc', 'gym', 'california fitness',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['education', 'study'],
    targetNames: ['hoc tap', 'giao duc'],
    keywords: [
      'hoc phi', 'nha sach', 'fahasa', 'phuong nam', 'tiki sach', 'udemy', 'coursera',
      'ielts', 'toeic', 'tieng anh', 'van phong pham', 'thien long', 'in an', 'photocopy',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['entertainment', 'leisure'],
    targetNames: ['giai tri', 'vui choi'],
    keywords: [
      'cgv', 'lotte cinema', 'galaxy cinema', 'bhd star', 'beta cinema', 'rap chieu phim',
      'netflix', 'spotify', 'youtube premium', 'steam', 'garena', 'karaoke', 'bida', 'bowling', 'du lich',
    ],
  },
  {
    kind: 'expense',
    targetCodes: ['shopping', 'fashion'],
    targetNames: ['mua sam', 'thoi trang'],
    keywords: [
      'shopee', 'lazada', 'tiki', 'tiktok shop', 'uniqlo', 'zara', 'h&m', 'routine', 'coolmate',
      'canifa', 'yody', 'the gioi di dong', 'dien may xanh', 'fpt shop', 'cellphones', 'hasaki',
      'guardian', 'watson', 'watsons', 'sociolla', 'mua sam', 'quan ao', 'giay dep', 'my pham',
    ],
  },

  // Thu nhập
  {
    kind: 'income',
    targetCodes: ['salary', 'wage'],
    targetNames: ['luong', 'lam them'],
    keywords: ['luong', 'salary', 'payroll', 'tra luong', 'thanh toan luong', 'thu lao', 'part time', 'freelance'],
  },
  {
    kind: 'income',
    targetCodes: ['bonus', 'gift'],
    targetNames: ['thuong', 'qua tang'],
    keywords: ['thuong', 'bonus', 'li xi', 'qua tang', 'hoa hong', 'commission', 'hoan tien', 'cashback'],
  },
  {
    kind: 'income',
    targetCodes: ['investment', 'interest'],
    targetNames: ['dau tu', 'lai suat'],
    keywords: ['lai tien gui', 'tra lai', 'co tuc', 'chung khoan', 'tiet kiem', 'dau tu'],
  },
  {
    kind: 'income',
    targetCodes: ['allowance', 'transfer_in'],
    targetNames: ['tro cap', 'gia dinh', 'nhan chuyen khoan'],
    keywords: ['tro cap', 'bo gui', 'me gui', 'ba gui', 'gia dinh', 'hoc bong'],
  },
];

/** Bỏ dấu tiếng Việt và chuyển chữ thường để so khớp từ khóa ổn định trên cả OCR mất dấu. */
export function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingCategory(
  rule: KeywordRule,
  categories: readonly CaptureCategoryOption[],
): CaptureCategoryOption | null {
  const sameKind = categories.filter((c) => c.kind === rule.kind);
  for (const code of rule.targetCodes) {
    const byCode = sameKind.find((c) => c.code !== null && c.code.toLowerCase() === code);
    if (byCode) return byCode;
  }
  for (const targetName of rule.targetNames) {
    const byName = sameKind.find((c) => {
      const n = stripVietnameseDiacritics(normalizeNameKey(c.name));
      return n === targetName || n.includes(targetName) || targetName.includes(n);
    });
    if (byName) return byName;
  }
  return null;
}

/**
 * Suy luận `categoryId` thật trong DB từ văn bản OCR hoặc thông báo ngân hàng.
 * Trả `{ categoryId: null, matchedKeyword: null }` nếu không có từ khóa khớp (để bộ hậu kiểm fallback sang "Khác").
 */
export function inferCategoryIdFromText(
  text: string,
  kind: CategoryKind,
  categories: readonly CaptureCategoryOption[],
): { categoryId: Id | null; matchedKeyword: string | null } {
  const normalized = ` ${stripVietnameseDiacritics(text)} `;
  if (normalized.trim() === '') return { categoryId: null, matchedKeyword: null };

  for (const rule of KEYWORD_RULES) {
    if (rule.kind !== kind) continue;
    for (const kw of rule.keywords) {
      const needle = stripVietnameseDiacritics(kw);
      if (!needle) continue;
      if (normalized.includes(needle)) {
        const matched = findMatchingCategory(rule, categories);
        if (matched) return { categoryId: matched.id, matchedKeyword: kw.trim() };
      }
    }
  }
  return { categoryId: null, matchedKeyword: null };
}
