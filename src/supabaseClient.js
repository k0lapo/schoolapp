// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ijuberpjhknjaqkvmmax.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlqdWJlcnBqaGtuamFxa3ZtbWF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM0MDQzMjksImV4cCI6MjA2ODk4MDMyOX0.AJ4zozqJiQyXj0uH_xjT9mws6fS0lME3b5dNxzLHNQQ';

export const supabase = createClient(supabaseUrl, supabaseKey);
