import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { profiles } from '@/db/schema';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface AdminUser {
  id: string;
  email: string;
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  try {
    const db = getDb();
    const [profile] = await db
      .select({ id: profiles.id, email: profiles.email, role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    if (!profile || profile.role !== 'admin') return null;
    return { id: profile.id, email: profile.email };
  } catch {
    return null;
  }
}
