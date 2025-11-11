import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wwjhbbyvgmsnnzhkvgrg.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3amhiYnl2Z21zbm56aGt2Z3JnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNzg1MTksImV4cCI6MjA3Nzg1NDUxOX0.jJDuvqMR_SqnDxC7X3-2FKBvKu99VqEzTH7Yn92nqzA'

const supabase = createClient(supabaseUrl, supabaseKey)

const { data, error } = await supabase.from('products').select('*')

console.log("✅ Data:", data)
console.log("❌ Error:", error)
