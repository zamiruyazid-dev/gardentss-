import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/app/components/ui/card';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/app/components/ui/select';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { API_BASE_URL } from '@/app/config/apiBase';
import { DODSheet } from '@/app/components/tables/DODSheet';
import { GLOBAL_TRADES, getLevelsForTrade } from '@/app/constants/tradesAndLevels';

export default function DODExternalSheets() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [trade, setTrade] = useState('');
  const [levelId, setLevelId] = useState('');
  const [gender, setGender] = useState('all');
  const [search, setSearch] = useState('');

  const activeLevels = trade ? getLevelsForTrade(trade) : [];

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (trade) params.set('trade_code', trade);
      if (levelId) params.set('level_number', levelId.toString());
      if (gender && gender !== 'all') params.set('gender', gender);
      params.set('limit', '200');

      const res = await fetch(`${API_BASE_URL}/global-sheets/students?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (data && data.success) {
        // Normalize to the structure expected by DODSheet / GlobalStudentSheet
        const list = (data.students || []).map((s: any) => ({
          id: String(s.id || s.student_id || s.student_code || Math.random()),
          name: `${s.first_name || s.name || ''} ${s.last_name || ''}`.trim(),
          grade: s.grade || `Level ${s.level_number || s.level || ''}`,
          class: s.class_name || s.class || '',
          age: s.age || null,
          gender: s.gender || s.sex || 'unknown',
          guardianName: s.guardian_name || s.linked_parent_name || '',
          guardianPhone: s.phone || s.guardian_phone || '',
          fees: s.fees || 0,
          feesPaid: s.fees_paid || 0,
          feesBalance: s.fees_balance || 0,
          attendance: s.attendance_percentage || s.attendance || 0,
          behavior: s.conduct_grade || s.behavior || (s.conduct_score && s.conduct_score < 40 ? 'poor' : 'good'),
          academicPerformance: s.gpa || s.academic_performance || 0,
          subjects: s.subjects || [],
          enrollmentDate: s.enrollment_date || s.academic_year || '',
          status: s.status || 'active'
        }));
        setStudents(list);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error('Failed loading external students', err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [trade, levelId, gender, search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return (
    <div className="p-4">
      <div className="max-w-5xl mx-auto space-y-4">
        <Card>
          <CardContent className="flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[200px]">
              <Input placeholder="Search students by name or code" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div className="w-48">
              <Select value={trade} onValueChange={v => { setTrade(v); setLevelId(''); }}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select Trade" />
                </SelectTrigger>
                <SelectContent>
                  {GLOBAL_TRADES.map(t => (
                    <SelectItem key={t.code} value={t.code}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-48">
              <Select value={levelId} onValueChange={v => setLevelId(v)} disabled={!trade}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder={trade ? 'Select Level' : 'Select Trade first'} />
                </SelectTrigger>
                <SelectContent>
                  {activeLevels.map(l => (
                    <SelectItem key={l.id} value={String(l.level_number)}>{l.level_number}{l.level_suffix ? ` ${l.level_suffix}` : ''}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Select value={gender} onValueChange={v => setGender(v)}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Gender" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={fetchStudents} className="h-10">Refresh</Button>
              <Button onClick={() => { setSearch(''); setTrade(''); setLevelId(''); setGender('all'); }} variant="outline" className="h-10">Clear</Button>
            </div>
          </CardContent>
        </Card>

        <div>
          {loading ? (
            <div className="text-center py-20">Loading students...</div>
          ) : (
            <DODSheet students={students} />
          )}
        </div>
      </div>
    </div>
  );
}
