/**
 * DOD Real Data Component
 * Fetches real data from database with advanced filtering
 * Supports all levels (Level 1-3 with suffixes)
 */

import React, { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '@/app/config/apiBase';
import apiService from '@/app/services/apiService';

// Types
interface Student {
  student_id: number;
  student_code: string;
  first_name: string;
  last_name: string;
  trade_code: string;
  trade_name: string;
  level_number: number;
  level_suffix?: string;
  gender: string;
  phone: string;
  email?: string;
  conduct_score: number;
  attendance_percentage: number;
  gpa?: number;
  guardian_name?: string;
  guardian_phone?: string;
  discipline_count?: number;
  leave_count?: number;
}

interface DODStats {
  students: {
    total_students: number;
    male_students: number;
    female_students: number;
    avg_attendance: number;
    avg_gpa: number;
    avg_conduct_score: number;
    at_risk_conduct: number;
  };
  discipline: {
    total_incidents: number;
    critical_incidents: number;
    high_incidents: number;
    medium_incidents: number;
    low_incidents: number;
    recent_incidents: number;
    pending_incidents: number;
  };
  leaves: {
    total_leaves: number;
    active_leaves: number;
    sick_leaves: number;
    family_leaves: number;
    recent_leaves: number;
  };
  payments: {
    total_fees: number;
    total_paid: number;
    total_balance: number;
    unpaid_students: number;
    partial_students: number;
  };
}

interface TradeLevel {
  trade_code: string;
  trade_name: string;
  student_count: number;
}

interface LevelInfo {
  level_number: number;
  level_suffix?: string;
  student_count: number;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

// Hook for fetching students with filters
export const useDODRealStudents = (filters: {
  trade_code?: string;
  level_number?: number;
  level_suffix?: string;
  gender?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
} = {}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getDODRealStudents(filters);
      if (response.success) {
        setStudents(response.students || []);
        setPagination(response.pagination || null);
      } else {
        setError(response.message || 'Failed to fetch students');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return { students, loading, error, pagination, refetch: fetchStudents };
};

// Hook for fetching stats
export const useDODStats = () => {
  const [stats, setStats] = useState<DODStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getDODStats();
      if (response.success) {
        setStats(response.stats);
      } else {
        setError(response.message || 'Failed to fetch stats');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
};

// Hook for fetching trades and levels
export const useDODTradesAndLevels = () => {
  const [trades, setTrades] = useState<TradeLevel[]>([]);
  const [levels, setLevels] = useState<LevelInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTradesAndLevels = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getDODTradesAndLevels();
      if (response.success) {
        setTrades(response.trades || []);
        setLevels(response.levels || []);
      } else {
        setError(response.message || 'Failed to fetch trades and levels');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTradesAndLevels();
  }, [fetchTradesAndLevels]);

  return { trades, levels, loading, error, refetch: fetchTradesAndLevels };
};

// Hook for fetching at-risk students
export const useDODAtRiskStudents = (type: 'conduct' | 'attendance' | 'academic' | 'payment' | 'all' = 'all', filters: {
  trade_code?: string;
  level_number?: number;
} = {}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAtRisk = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getDODAtRiskStudents({ type, ...filters });
      if (response.success) {
        setStudents(response.at_risk_students || []);
      } else {
        setError(response.message || 'Failed to fetch at-risk students');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [type, JSON.stringify(filters)]);

  useEffect(() => {
    fetchAtRisk();
  }, [fetchAtRisk]);

  return { students, loading, error, refetch: fetchAtRisk };
};

// Hook for quick student search
export const useDODStudentSearch = (query: string, limit: number = 20) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.length < 2) {
      setStudents([]);
      return;
    }

    const searchStudents = async () => {
      setLoading(true);
      try {
        const response = await apiService.getDODStudentSearch(query, limit);
        if (response.success) {
          setStudents(response.students || []);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(searchStudents, 300);
    return () => clearTimeout(debounce);
  }, [query, limit]);

  return { students, loading };
};

// Main Component with filters UI
interface DODRealDataPanelProps {
  defaultTrade?: string;
  defaultLevel?: number;
}

export const DODRealDataPanel: React.FC<DODRealDataPanelProps> = ({ 
  defaultTrade = 'all',
  defaultLevel = undefined 
}) => {
  const [selectedTrade, setSelectedTrade] = useState<string>(defaultTrade);
  const [selectedLevel, setSelectedLevel] = useState<number | undefined>(defaultLevel);
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { students, loading, error, pagination, refetch } = useDODRealStudents({
    trade_code: selectedTrade !== 'all' ? selectedTrade : undefined,
    level_number: selectedLevel,
    gender: selectedGender !== 'all' ? selectedGender : undefined,
    search: searchQuery || undefined,
    page: 1,
    limit: 50,
  });

  const { stats } = useDODStats();
  const { trades, levels } = useDODTradesAndLevels();

  return (
    <div className="p-4 space-y-4">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-700">{stats.students.total_students}</div>
            <div className="text-sm text-blue-600">Total Students</div>
          </div>
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-700">
              {stats.students.avg_attendance?.toFixed(1) || 0}%
            </div>
            <div className="text-sm text-green-600">Avg Attendance</div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <div className="text-2xl font-bold text-yellow-700">{stats.discipline.total_incidents}</div>
            <div className="text-sm text-yellow-600">Total Incidents</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-700">{stats.leaves.active_leaves}</div>
            <div className="text-sm text-purple-600">Active Leaves</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg">
        <select
          value={selectedTrade}
          onChange={(e) => setSelectedTrade(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="all">All Trades</option>
          {trades.map((trade) => (
            <option key={trade.trade_code} value={trade.trade_code}>
              {trade.trade_name} ({trade.student_count})
            </option>
          ))}
        </select>

        <select
          value={selectedLevel || ''}
          onChange={(e) => setSelectedLevel(e.target.value ? parseInt(e.target.value) : undefined)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">All Levels</option>
          <option value="1">Level 1</option>
          <option value="2">Level 2</option>
          <option value="3">Level 3</option>
        </select>

        <select
          value={selectedGender}
          onChange={(e) => setSelectedGender(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="all">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>

        <input
          type="text"
          placeholder="Search students..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[200px] bg-white"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Students Table */}
      {!loading && !error && (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full border divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trade</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Level</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Conduct</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student.student_id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 whitespace-nowrap text-sm">{student.student_code}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                      {student.first_name} {student.last_name}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">{student.trade_name}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                      L{student.level_number}{student.level_suffix || ''}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">{student.gender}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        student.conduct_score >= 30 ? 'bg-green-100 text-green-800' :
                        student.conduct_score >= 20 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {student.conduct_score}
                      </span>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                      {student.attendance_percentage?.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Results count */}
          <div className="text-sm text-gray-600">
            Showing {students.length} of {pagination?.total || 0} students
          </div>
        </>
      )}
    </div>
  );
};

export default DODRealDataPanel;
