import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { TENANT_SLUG } from '@/lib/env';
import type { Tenant } from '@/lib/types';

export const requireAdmin = cache(async () => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect('/admin/login');
  const { data } = await supabase
    .from('tenant_members')
    .select('role, tenants!inner(*)')
    .eq('user_id', auth.user.id)
    .eq('tenants.slug', TENANT_SLUG)
    .maybeSingle();
  if (!data) return { supabase, tenant: null as Tenant | null, role: null as string | null, email: auth.user.email ?? '' };
  const tenant = (Array.isArray(data.tenants) ? data.tenants[0] : data.tenants) as unknown as Tenant;
  return { supabase, tenant, role: data.role as string, email: auth.user.email ?? '' };
});
