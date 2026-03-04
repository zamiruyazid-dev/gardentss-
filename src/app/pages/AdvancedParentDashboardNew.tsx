import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Users, BookOpen, Calendar, Award, DollarSign, 
  TrendingUp, Clock, CheckCircle, AlertCircle, Loader2,
  GraduationCap, Activity, MessageSquare, Bell, LogOut,
  ChevronRight, Home, Book, Calculator, Target, Star
} from 'lucide-react';

interface AdvancedParentDashboardNewProps {
  onNavigate: (page: string) => void;
}

interface Child {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  student_id: string;
  class_name: string;
  level: string;
  avatar?: string;
}

interface DashboardData {
  academics?: {
    gpa: number;
    rank: number;
    total_students: number;
    subjects: number;
    average: number;
  };
  attendance?: {
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };
  fees?: {
    total: number;
    paid: number;
    balance: number;
    due_date: string;
  };
  discipline?: {
    points: number;
    rank: number;
    incidents: number;
  };
  recentGrades?: Array<{
    subject: string;
    grade: number;
    date: string;
  }>;
}

const AdvancedParentDashboardNew: React.FC<AdvancedParentDashboardNewProps> = ({ onNavigate }) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch children on mount
  useEffect(() => {
    fetchChildren();
  }, []);

  // Fetch data when selected child changes
  useEffect(() => {
    if (selectedChild) {
      fetchChildData(selectedChild.user_id);
    }
  }, [selectedChild]);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/parent-dashboard/my-children', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const childrenArray = Array.isArray(data) ? data : [];
        setChildren(childrenArray);
        
        // Auto-select first child if available
        if (childrenArray.length > 0 && !selectedChild) {
          setSelectedChild(childrenArray[0]);
        }
      } else {
        setError('Failed to load children');
      }
    } catch (err) {
      console.error('Error fetching children:', err);
      setError('Failed to load children data');
    } finally {
      setLoading(false);
    }
  };

  const fetchChildData = async (childId: number) => {
    try {
      setDataLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // Fetch multiple endpoints in parallel
      const [dashboardRes, gradesRes, attendanceRes] = await Promise.all([
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childId}/dashboard`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childId}/marks`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childId}/attendance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const dashboard = dashboardRes.ok ? await dashboardRes.json() : {};
      const grades = gradesRes.ok ? await gradesRes.json() : [];
      const attendance = attendanceRes.ok ? await attendanceRes.json() : {};

      setDashboardData({
        ...dashboard,
        recentGrades: Array.isArray(grades) ? grades.slice(0, 5) : [],
        attendance: attendance
      });
    } catch (err) {
      console.error('Error fetching child data:', err);
      setError('Failed to load child data');
    } finally {
      setDataLoading(false);
    }
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'bg-green-500';
    if (grade >= 80) return 'bg-emerald-400';
    if (grade >= 70) return 'bg-blue-400';
    if (grade >= 60) return 'bg-yellow-400';
    if (grade >= 50) return 'bg-orange-400';
    return 'bg-red-400';
  };

  const getGradeLetter = (grade: number) => {
    if (grade >= 90) return 'A+';
    if (grade >= 80) return 'A';
    if (grade >= 70) return 'B';
    if (grade >= 60) return 'C';
    if (grade >= 50) return 'D';
    return 'F';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-8 max-w-md text-center"
        >
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Children Linked</h2>
          <p className="text-gray-600 mb-6">
            You haven't linked any children to your account yet. 
            Link your child's account to view their academic information.
          </p>
          <button
            onClick={() => onNavigate('parent-link-child')}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:from-indigo-700 hover:to-purple-700 transition-all"
          >
            Link Child Account
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 pt-8 pb-24">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => onNavigate('home')}
              className="text-white/80 hover:text-white flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
              Home
            </button>
            <button
              className="text-white/80 hover:text-white flex items-center gap-2"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Parent Dashboard</h1>
          <p className="text-indigo-100">Monitor your child's academic progress</p>
        </div>
      </div>

      {/* Child Selector */}
      <div className="container mx-auto px-4 -mt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-4 mb-6"
        >
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Select Child / Hitamo Umwana
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {children.map((child) => (
              <button
                key={child.id}
                onClick={() => setSelectedChild(child)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  selectedChild?.id === child.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">
                      {child.first_name} {child.last_name}
                    </p>
                    <p className="text-sm text-gray-500">{child.class_name}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Content */}
      {selectedChild && (
        <div className="container mx-auto px-4 pb-8">
          {/* Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'academics', label: 'Academics', icon: BookOpen },
              { id: 'attendance', label: 'Attendance', icon: Calendar },
              { id: 'fees', label: 'Fees', icon: DollarSign }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {dataLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center py-12"
              >
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </motion.div>
            ) : activeTab === 'overview' ? (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {/* Academic Summary Card */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                    </div>
                    <span className="text-xs text-gray-500">Academic</span>
                  </div>
                  <p className="text-3xl font-black text-gray-900 mb-1">
                    {dashboardData?.academics?.gpa?.toFixed(1) || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-500">GPA Score</p>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm">
                      Rank: <span className="font-bold">#{dashboardData?.academics?.rank || 'N/A'}</span>
                      <span className="text-gray-400"> / {dashboardData?.academics?.total_students || 'N/A'}</span>
                    </p>
                  </div>
                </div>

                {/* Attendance Card */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <span className="text-xs text-gray-500">Attendance</span>
                  </div>
                  <p className="text-3xl font-black text-gray-900 mb-1">
                    {dashboardData?.attendance?.percentage?.toFixed(0) || '0'}%
                  </p>
                  <p className="text-sm text-gray-500">Present Rate</p>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm">
                      Present: <span className="font-bold text-green-600">{dashboardData?.attendance?.present || 0}</span>
                      <span className="text-gray-400"> | Absent: </span>
                      <span className="font-bold text-red-500">{dashboardData?.attendance?.absent || 0}</span>
                    </p>
                  </div>
                </div>

                {/* Fees Card */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-yellow-600" />
                    </div>
                    <span className="text-xs text-gray-500">Fees</span>
                  </div>
                  <p className="text-3xl font-black text-gray-900 mb-1">
                    {dashboardData?.fees?.balance?.toLocaleString() || '0'} RWF
                  </p>
                  <p className="text-sm text-gray-500">Balance Due</p>
                  <div className="mt-4 pt-4 border-t">
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div 
                        className="bg-yellow-500 h-2 rounded-full"
                        style={{ width: `${((dashboardData?.fees?.paid || 0) / (dashboardData?.fees?.total || 1)) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500">
                      {((dashboardData?.fees?.paid || 0) / (dashboardData?.fees?.total || 1) * 100).toFixed(0)}% paid
                    </p>
                  </div>
                </div>

                {/* Discipline Card */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <Star className="w-6 h-6 text-purple-600" />
                    </div>
                    <span className="text-xs text-gray-500">Conduct</span>
                  </div>
                  <p className="text-3xl font-black text-gray-900 mb-1">
                    {dashboardData?.discipline?.points || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-500">Conduct Points</p>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm">
                      Rank: <span className="font-bold">#{dashboardData?.discipline?.rank || 'N/A'}</span>
                      <span className="text-gray-400"> | Incidents: </span>
                      <span className="font-bold">{dashboardData?.discipline?.incidents || 0}</span>
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : activeTab === 'academics' ? (
              <motion.div
                key="academics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Grades</h3>
                <div className="space-y-4">
                  {dashboardData?.recentGrades?.map((grade, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 ${getGradeColor(grade.grade)} rounded-xl flex items-center justify-center text-white font-bold`}>
                          {getGradeLetter(grade.grade)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{grade.subject}</p>
                          <p className="text-sm text-gray-500">{grade.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-gray-900">{grade.grade}</p>
                        <p className="text-xs text-gray-500">points</p>
                      </div>
                    </div>
                  ))}
                  {(!dashboardData?.recentGrades || dashboardData.recentGrades.length === 0) && (
                    <p className="text-center text-gray-500 py-8">No grades available</p>
                  )}
                </div>
              </motion.div>
            ) : activeTab === 'attendance' ? (
              <motion.div
                key="attendance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Attendance Record</h3>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-6 bg-green-50 rounded-xl">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-green-600">{dashboardData?.attendance?.present || 0}</p>
                    <p className="text-sm text-gray-600">Present</p>
                  </div>
                  <div className="text-center p-6 bg-red-50 rounded-xl">
                    <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-red-600">{dashboardData?.attendance?.absent || 0}</p>
                    <p className="text-sm text-gray-600">Absent</p>
                  </div>
                  <div className="text-center p-6 bg-yellow-50 rounded-xl">
                    <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-yellow-600">{dashboardData?.attendance?.late || 0}</p>
                    <p className="text-sm text-gray-600">Late</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className="bg-green-500 h-4 rounded-full transition-all"
                    style={{ width: `${dashboardData?.attendance?.percentage || 0}%` }}
                  />
                </div>
                <p className="text-center mt-2 text-gray-600">{dashboardData?.attendance?.percentage?.toFixed(1) || 0}% Attendance Rate</p>
              </motion.div>
            ) : activeTab === 'fees' ? (
              <motion.div
                key="fees"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Fee Status</h3>
                <div className="space-y-4">
                  <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Total Fees</span>
                    <span className="font-bold text-gray-900">{dashboardData?.fees?.total?.toLocaleString() || 0} RWF</span>
                  </div>
                  <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Amount Paid</span>
                    <span className="font-bold text-green-600">{dashboardData?.fees?.paid?.toLocaleString() || 0} RWF</span>
                  </div>
                  <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Balance</span>
                    <span className="font-bold text-red-600">{dashboardData?.fees?.balance?.toLocaleString() || 0} RWF</span>
                  </div>
                </div>
                {dashboardData?.fees?.due_date && (
                  <p className="text-center mt-4 text-sm text-gray-500">
                    Due Date: {dashboardData.fees.due_date}
                  </p>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* View Child Details Button */}
          {selectedChild && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              onClick={() => onNavigate(`parent-child/${selectedChild.user_id}`)}
              className="w-full mt-6 bg-white border-2 border-indigo-200 text-indigo-600 py-4 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
            >
              View Full Child Details
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
};

export default AdvancedParentDashboardNew;
