/* DockHub: app constants and Supabase configuration */

const VERSION='1.0.0';
const DEV_LINK='https://codeswithdark.vercel.app/';
/* ---- SUPABASE CONFIG: paste your project values (Project Settings > API) ---- */
const SUPABASE_URL='https://rtdhwjkpdowprwwpoord.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_LFFLmBtG-adRQVqrE2s_Pg_z_o1sOZO';
const ADMIN='codeswithdark83@gmail.com'; /* cosmetic only: the server enforces admin in supabase-setup.sql */
const sb=(window.supabase&&!/YOUR_/.test(SUPABASE_URL))?supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const REDIR=location.href.split('#')[0].split('?')[0];
const GLOGO='<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.500 3.1-7.500z"/><path fill="#34A853" d="M12 22c2.800 0 5.100-.9 6.800-2.500l-3.300-2.600c-.9.600-2.100 1-3.500 1-2.700 0-5-1.800-5.800-4.300H2.800v2.700A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.200 13.600a6 6 0 0 1 0-3.800V7.100H2.800a10 10 0 0 0 0 9.200z"/><path fill="#EA4335" d="M12 5.900c1.500 0 2.900.5 4 1.600l3-3A10 10 0 0 0 2.800 7.100l3.400 2.700C7 7.700 9.300 5.900 12 5.900z"/></svg>';
const isAdmin=()=>!!S.user&&S.user.email===ADMIN;
