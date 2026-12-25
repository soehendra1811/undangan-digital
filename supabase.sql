create table rsvps(id uuid primary key,name text not null check(char_length(name) between 2 and 80),
 status text not null check(status in('Hadir','Tidak Hadir')),guest_count int not null check(guest_count between 0 and 5),
 check((status='Hadir')=(guest_count>0)),ip text,created_at timestamptz not null default now());
create table wedding_wishes(id uuid primary key,guest_name text not null check(char_length(guest_name) between 2 and 80),
 message text not null check(char_length(message) between 3 and 500),
 moderation_status text not null default 'pending' check(moderation_status in('pending','approved','rejected')),
 ip text,created_at timestamptz not null default now());
create table admins(user_id uuid primary key references auth.users on delete cascade);
alter table rsvps enable row level security;
alter table wedding_wishes enable row level security;
alter table admins enable row level security;
create function is_admin() returns boolean language sql stable security definer set search_path=public as
 $$select exists(select 1 from admins where user_id=auth.uid())$$;
create function client_ip() returns text language sql stable as
 $$select md5(coalesce(split_part(nullif(current_setting('request.headers',true),'')::json->>'x-forwarded-for',',',1),'?'))$$;
create function submit_rsvp(p_id uuid,p_name text,p_status text,p_count int) returns void
language plpgsql security definer set search_path=public as $$begin
 perform pg_advisory_xact_lock(1);
 if exists(select 1 from rsvps where id=p_id) then return; end if;
 if (select count(*) from rsvps where ip=client_ip() and created_at>now()-interval '1 hour')>=30
  or (select count(*) from rsvps where created_at>now()-interval '1 minute')>=60
 then raise exception 'Terlalu banyak kiriman, coba lagi nanti'; end if;
 insert into rsvps values(p_id,trim(p_name),p_status,p_count,client_ip());
end$$;
create function submit_wish(p_id uuid,p_name text,p_message text,p_trap text) returns void
language plpgsql security definer set search_path=public as $$begin
 perform pg_advisory_xact_lock(2);
 if coalesce(p_trap,'')<>'' or exists(select 1 from wedding_wishes where id=p_id) then return; end if;
 if (select count(*) from wedding_wishes where ip=client_ip() and created_at>now()-interval '1 hour')>=10
  or (select count(*) from wedding_wishes where created_at>now()-interval '1 minute')>=30
 then raise exception 'Terlalu banyak kiriman, coba lagi nanti'; end if;
 insert into wedding_wishes(id,guest_name,message,ip) values(p_id,trim(p_name),trim(p_message),client_ip());
end$$;
revoke all on rsvps,wedding_wishes,admins from anon,authenticated;
grant select on rsvps to authenticated;
grant select(id,guest_name,message,moderation_status,created_at) on wedding_wishes to anon,authenticated;
grant update(moderation_status) on wedding_wishes to authenticated;
create policy r_admin on rsvps for select to authenticated using(is_admin());
create policy w_public on wedding_wishes for select using(moderation_status='approved');
create policy w_admin on wedding_wishes for select to authenticated using(is_admin());
create policy w_mod on wedding_wishes for update to authenticated using(is_admin()) with check(is_admin());
grant execute on function submit_rsvp,submit_wish,is_admin to anon,authenticated;
