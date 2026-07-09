-- 删除已有策略（如果存在）
DROP POLICY IF EXISTS "Enable read access for all users" ON surveys;
DROP POLICY IF EXISTS "Enable insert access for all users" ON surveys;
DROP POLICY IF EXISTS "Enable delete access for all users" ON surveys;

-- 重新创建策略
CREATE POLICY "Enable read access for all users" ON surveys
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON surveys
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable delete access for all users" ON surveys
  FOR DELETE USING (true);

-- 启用 RLS
ALTER TABLE surveys ENABLE ROW LEVEL SECURITY;

-- 验证
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'surveys';
SELECT policyname, permissive, roles, cmd, qual, with_check FROM pg_policies WHERE tablename = 'surveys';