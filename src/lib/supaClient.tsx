import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://hzcpzslabpberfvvfhol.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh6Y3B6c2xhYnBiZXJmdnZmaG9sIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzE4MDA4OCwiZXhwIjoyMDY4NzU2MDg4fQ.o8golQ0Tm0NVB1V60Wk4yCAUmNaV2zgc1HTSdnhJH5Q";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

export default supabase;