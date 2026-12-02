export const SHOP = {
  nameAr: 'الأسواني', nameEn: 'Al-Aswani',
  phone: '01000000000', wa: '201000000000',
  addrAr: 'الإسكندرية، مصر (عنوان تجريبي)', addrEn: 'Alexandria, Egypt (sample address)',
  lat: 31.2001, lng: 29.9187,
  hoursAr: 'يوميًا ١٠ ص – ١٠ م (الجمعة ٤ م – ١٠ م)', hoursEn: 'Daily 10 AM – 10 PM (Fri 4 PM – 10 PM)'
};
export const PAY: Record<string, {ar: string; en: string; num: string}> = {
  cod: {ar: 'الدفع عند الاستلام / من الفرع', en: 'Cash on delivery / pickup', num: ''},
  vodafone: {ar: 'فودافون كاش', en: 'Vodafone Cash', num: '01000000001'},
  etisalat: {ar: 'اتصالات كاش', en: 'Etisalat Cash', num: '01100000002'},
  we: {ar: 'WE Pay', en: 'WE Pay', num: '01500000003'},
  orange: {ar: 'أورانج كاش', en: 'Orange Cash', num: '01200000004'},
  instapay: {ar: 'إنستاباي', en: 'InstaPay', num: 'aswani@instapay'}
};
export const CATS: Record<string, {ar: string; en: string}> = {
  laptops: {ar: 'لابتوب', en: 'Laptops'},
  desktops: {ar: 'كمبيوتر مكتبي', en: 'Desktops'},
  printers: {ar: 'طابعات', en: 'Printers'},
  accessories: {ar: 'إكسسوارات', en: 'Accessories'}
};
export const FREE_SHIP = 15000;
export const SHIP_FEE = 60;
export const WARRANTY_DEFAULT: Record<string, number> = {laptops: 12, desktops: 12, printers: 12, accessories: 6};
export const PHOTO_DIR = 'img/products/';
export const DEMO_ADMIN_PASSWORD = 'aswani2026';
