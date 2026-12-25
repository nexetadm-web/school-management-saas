-- Optional schema enhancements for fee payments and public admissions
ALTER TABLE IF EXISTS public.fee_records ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'cash';
ALTER TABLE IF EXISTS public.fee_records ADD COLUMN IF NOT EXISTS receipt_no TEXT;
ALTER TABLE IF EXISTS public.fee_records ADD COLUMN IF NOT EXISTS discount NUMERIC(10, 2) DEFAULT 0;
ALTER TABLE IF EXISTS public.fee_records ADD COLUMN IF NOT EXISTS due_date DATE;

ALTER TABLE IF EXISTS public.online_admissions ADD COLUMN IF NOT EXISTS b_form TEXT;
ALTER TABLE IF EXISTS public.online_admissions ADD COLUMN IF NOT EXISTS mother_name TEXT;
ALTER TABLE IF EXISTS public.online_admissions ADD COLUMN IF NOT EXISTS mother_phone TEXT;

ALTER TABLE IF EXISTS public.admissions ADD COLUMN IF NOT EXISTS b_form TEXT;
ALTER TABLE IF EXISTS public.admissions ADD COLUMN IF NOT EXISTS mother_name TEXT;
ALTER TABLE IF EXISTS public.admissions ADD COLUMN IF NOT EXISTS mother_phone TEXT;
