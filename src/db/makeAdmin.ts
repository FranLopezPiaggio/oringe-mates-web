import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { getDb } from './index';
import { profiles } from './schema';

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Uso: npm run db:make-admin -- <email> <password>');
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secretKey) {
    console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY en .env');
    process.exit(1);
  }

  const supabase = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listError) throw listError;

  let user = listData.users.find((candidate) => candidate.email?.toLowerCase() === email.toLowerCase());

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    user = data.user;
  }

  const db = getDb();
  await db
    .insert(profiles)
    .values({ id: user.id, email: user.email ?? email, role: 'admin' })
    .onConflictDoUpdate({
      target: profiles.id,
      set: { email: user.email ?? email, role: 'admin' },
    });

  console.log(`Usuario admin listo: ${user.email}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
