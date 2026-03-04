import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, BookOpen, Calendar, Award, DollarSign, TrendingUp, 
  Clock, CheckCircle, AlertCircle, Loader2, ArrowLeft,
  GraduationCap, Activity, MessageSquare, Bell, LogOut,
  ChevronRight, Home, Book, Calculator, Target, Star,
  Mail, Phone, MapPin, Building
} from 'lucide-react';

interface ChildDetailPageNewProps {
  childId: string;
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
  email?: string;
  phone?: string;
  address?: string;
  date_of_birth?: string;
  gender?: string;
}

interface ChildData {
  profile?: Child;
  academics?: {
    gpa: number;
    rank: number;
    total_students: number;
    subjects: Array<{
      name: string;
      grade: number;
      teacher: string;
    }>;
    average: number;
  };
  attendance?: {
    present: number;
    absent: number;
    late: number;
    percentage: number;
    records: Array<{
      date: string;
      status: string;
    }>;
  };
  fees?: {
    total: number;
    paid: number;
    balance: number;
    due_date: string;
    payments: Array<{
      date: string;
      amount: number;
      method: string;
    }>;
  };
  discipline?: {
    points: number;
    rank: number;
    incidents: number;
    records: Array<{
      date: string;
      description: string;
      action: string;
    }>;
  };
  timetable?: Array<{
    day: string;
    periods: Array<{
      time: string;
      subject: string;
      room: string;
    }>;
  }>;
}

const ChildDetailPageNew: React.FC<ChildDetailPageNewProps> = ({ childId, onNavigate }) => {
  const [childData, setChildData] = useState<ChildData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    fetchChildData();
  }, [childId]);

  const fetchChildData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const childIdNum = parseInt(childId);
      
      // Fetch all data in parallel
      const [profileRes, marksRes, attendanceRes, feesRes, conductRes] = await Promise.all([
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childIdNum}/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childIdNum}/marks`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childIdNum}/attendance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childIdNum}/payments`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/parent-dashboard/children/${childIdNum}/conduct`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const profile = profileRes.ok ? await profileRes.json() : {};
      const marks = marksRes.ok ? await marksRes.json() : [];
      const attendance = attendanceRes.ok ? await attendanceRes.json() : {};
      const fees = feesRes.ok ? await feesRes.json() : {};
      const conduct = conductRes.ok ? await conductRes.json() : {};

      setChildData({
        profile,
        academics: {
          gpa: calculateGPA(marks),
          rank: 0,
          total_students: 0,
          subjects: marks,
          average: calculateAverage(marks)
        },
        attendance,
        fees,
        discipline: conduct
      });
    } catch (err) {
      console.error('Error fetching child data:', err);
      setError('Failed to load child data');
    } finally {
      setLoading(false);
    }
  };

  const calculateGPA = (marks: any[]) => {
    if (!Array.isArray(marks) || marks.length === 0) return 0;
    const sum = marks.reduce((acc: number, m: any) => acc + (m.grade || 0), 0);
    return sum / marks.length;
  };

  const calculateAverage = (marks: any[]) => {
    return calculateGPA(marks);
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

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'academics', label: 'Academics', icon: BookOpen },
    { id: 'attendance', label: 'Attendance', icon: Calendar },
    { id: 'fees', label: 'Fees', icon: DollarSign },
    { id: 'discipline', label: 'Conduct', icon: Star }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading child information...</p>
        </div>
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
              onClick={() => onNavigate('dashboard-parent')}
              className="text-white/80 hover:text-white flex items-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
            <button
              className="text-white/80 hover:text-white flex items-center gap-2"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
          
          {/* Child Info Card */}
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
              <User className="w-12 h-12 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white mb-2">
                {childData?.profile?.first_name} {childData?.profile?.last_name}
              </h1>
              <p className="text-indigo-100 text-lg">
                {childData?.profile?.class_name} • {childData?.profile?.level}
              </p>
              <p className="text-white/80 text-sm mt-1">
                Student ID: {childData?.profile?.student_id}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="container mx-auto px-4 -mt-12">
        <div className="bg-white rounded-2xl shadow-lg p-2 mb-6 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 pb-8">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Personal Information</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{childData?.profile?.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{childData?.profile?.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Address:</span>
                    <span className="font-medium">{childData?.profile?.address || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Date of Birth:</span>
                    <span className="font-medium">{childData?.profile?.date_of_birth || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Gender:</span>
                    <span className="font-medium">{childData?.profile?.gender || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-black text-blue-600">
                      {childData?.academics?.gpa?.toFixed(1) || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600">GPA</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-black text-green-600">
                      {childData?.attendance?.percentage?.toFixed(0) || '0'}%
                    </p>
                    <p className="text-sm text-gray-600">Attendance</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <Star className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-2xl font-black text-purple-600">
                      {childData?.discipline?.points || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600">Conduct Points</p>
                  </div>
                  <div className="bg-yellow-50 rounded-xl p-4 text-center">
                    <DollarSign className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                    <p className="text-2xl font-black text-yellow-600">
                      {(childData?.fees?.balance || 0).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">Balance (RWF)</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'academics' && (
            <motion.div
              key="academics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* GPA Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Academic Performance</h3>
                    <p className="text-gray-500 text-sm">Current semester grades</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-black text-indigo-600">
                      {childData?.academics?.gpa?.toFixed(1) || '0.0'}
                    </p>
                    <p className="text-sm text-gray-500">GPA</p>
                  </div>
                </div>
              </div>

              {/* Subject Grades */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Subject Grades</h3>
                <div className="space-y-3">
                  {childData?.academics?.subjects?.map((subject, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 ${getGradeColor(subject.grade)} rounded-xl flex items-center justify-center text-white font-bold`}>
                          {getGradeLetter(subject.grade)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{subject.name}</p>
                          <p className="text-sm text-gray-500">{subject.teacher || 'Teacher TBD'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-gray-900">{subject.grade}</p>
                        <p className="text-xs text-gray-500">points</p>
                      </div>
                    </div>
                  ))}
                  {(!childData?.academics?.subjects || childData.academics.subjects.length === 0) && (
                    <p className="text-center text-gray-500 py-8">No grades available yet</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'attendance' && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Attendance Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Attendance Overview</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-6 bg-green-50 rounded-xl">
                    <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-green-600">{childData?.attendance?.present || 0}</p>
                    <p className="text-sm text-gray-600">Present</p>
                  </div>
                  <div className="text-center p-6 bg-red-50 rounded-xl">
                    <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-red-600">{childData?.attendance?.absent || 0}</p>
                    <p className="text-sm text-gray-600">Absent</p>
                  </div>
                  <div className="text-center p-6 bg-yellow-50 rounded-xl">
                    <Clock className="w-10 h-10 text-yellow-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-yellow-600">{childData?.attendance?.late || 0}</p>
                    <p className="text-sm text-gray-600">Late</p>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Attendance Rate</span>
                    <span className="font-bold text-indigo-600">{childData?.attendance?.percentage?.toFixed(1) || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-green-500 h-4 rounded-full transition-all"
                      style={{ width: `${childData?.attendance?.percentage || 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'fees' && (
            <motion.div
              key="fees"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Fee Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Fee Summary</h3>
                <div className="space-y-4">
                  <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Total Fees</span>
                    <span className="font-bold text-gray-900">{(childData?.fees?.total || 0).toLocaleString()} RWF</span>
                  </div>
                  <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Amount Paid</span>
                    <span className="font-bold text-green-600">{(childData?.fees?.paid || 0).toLocaleString()} RWF</span>
                  </div>
                  <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Balance</span>
                    <span className="font-bold text-red-600">{(childData?.fees?.balance || 0).toLocaleString()} RWF</span>
                  </div>
                </div>
                {childData?.fees?.due_date && (
                  <p className="mt-4 text-center text-sm text-gray-500">
                    Due Date: {childData.fees.due_date}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'discipline' && (
            <motion.div
              key="discipline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Discipline Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Conduct & Discipline</h3>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-6 bg-purple-50 rounded-xl">
                    <Star className="w-10 h-10 text-purple-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-purple-600">{childData?.discipline?.points || 'N/A'}</p>
                    <p className="text-sm text-gray-600">Points</p>
                  </div>
                  <div className="text-center p-6 bg-blue-50 rounded-xl">
                    <TrendingUp className="w-10 h-10 text-blue-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-blue-600">#{childData?.discipline?.rank || 'N/A'}</p>
                    <p className="text-sm text-gray-600">Rank</p>
                  </div>
                  <div className="text-center p-6 bg-red-50 rounded-xl">
                    <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-2" />
                    <p className="text-3xl font-black text-red-600">{childData?.discipline?.incidents || 0}</p>
                    <p className="text-sm text-gray-600">Incidents</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ChildDetailPageNew;
