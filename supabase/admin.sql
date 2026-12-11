-- ตั้งบัญชีเป็นแอดมิน (เห็นปุ่มรีเซ็ตบอส + เควสวันนี้ในหน้าโปรไฟล์)
-- รันใน Supabase > SQL Editor โดยเปลี่ยนอีเมลเป็นของคนที่ต้องการ
-- app_metadata ผู้ใช้แก้เองไม่ได้ (ต่างจาก user_metadata) จึงปลอดภัย
-- หลังรัน ให้คนนั้นออกจากระบบแล้วเข้าใหม่ 1 ครั้ง
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'
where email = 'friend@example.com';

-- ยกเลิกแอดมิน:
-- update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = 'friend@example.com';
