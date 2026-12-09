/* ==========================================================
   CapyLearn – cấu hình Supabase
   Lấy 2 giá trị ở Supabase: Project Settings → API
     - Project URL           → url
     - anon / publishable key → anonKey
   (anon key được phép công khai; dữ liệu được bảo vệ bằng RLS
    trong supabase/schema.sql)
   Để trống thì web chạy như cũ, chỉ lưu trong trình duyệt.
   ========================================================== */
window.CAPY_SUPABASE = {
  url: 'https://klwelbywbnxfyltqxyzl.supabase.co',
  anonKey: 'sb_publishable_FiXROIxrYzExPaqAzSPezw_wBbl5aFw',
};
