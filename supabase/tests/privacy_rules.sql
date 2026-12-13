-- Privacy-rules test: can one household see or change another's data?
-- Run in Supabase SQL Editor. It creates two fake users, tries to break in, then undoes everything.
-- Pass = no error (the editor just shows Bob's set_config row). Fail = a red error naming the broken check.

begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'alice@test.invalid'),
  ('00000000-0000-0000-0000-00000000000b', 'bob@test.invalid');

set local role authenticated;

-- Act as Alice: add a profile to her household.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
insert into public.profiles (household_id, full_name)
  select household_id, 'Alice Test' from public.household_members;

do $$ begin
  assert (select count(*) from public.profiles) = 1, 'Alice cannot see her own profile';
  assert (select count(*) from public.households) = 1, 'Alice should see exactly her one household';
end $$;

-- Act as Bob: try to see, change, or attach to Alice's data.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

do $$
declare alice_household uuid;
begin
  assert (select count(*) from public.profiles) = 0, 'Bob can SEE Alice''s profiles';
  assert (select count(*) from public.households) = 1, 'Bob can see households other than his own';

  update public.profiles set full_name = 'hacked';
  delete from public.profiles;
  reset role;  -- peek as admin to confirm nothing changed
  assert (select full_name from public.profiles) = 'Alice Test', 'Bob could CHANGE or DELETE Alice''s profile';
  select household_id into alice_household from public.household_members
    where user_id = '00000000-0000-0000-0000-00000000000a';
  set local role authenticated;

  begin
    insert into public.profiles (household_id, full_name) values (alice_household, 'Intruder');
    raise exception 'Bob could ADD a profile to Alice''s household';
  exception when insufficient_privilege then null;  -- blocked, as it should be
  end;
end $$;

rollback;
