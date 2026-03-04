import React, { useState, useEffect } from 'react';
import { Users, Bell, MessageSquare, Calendar, TrendingUp, Award, AlertCircle, Send, FileText, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';

const API_BASE = 'http://localhost:5000/api';

interface EnhancedParentDashboardProps {
  onNavigate?: (page: string) => void;
}

const EnhancedParentDashboard: React.FC<EnhancedParentDashboardProps> = ({ onNavigate }) => {
  const [children, setChildren] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<any>(null);
  const [childReport, setChildReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchChildren();
    fetchNotifications();
    fetchMessages();
  }, []);

  const fetchChildren = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/my-children`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setChildren(data.children);
        if (data.children.length > 0) {
          setSelectedChild(data.children[0]);
          fetchChildReport(data.children[0].id);
        }
      }
    } catch (error) {
      console.error('Fetch children error:', error);
    }
  };

  const fetchChildReport = async (studentId: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/child-report/${studentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setChildReport(data);
      }
    } catch (error) {
      console.error('Fetch child report error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/notifications?limit=10`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unread_count);
      }
    } catch (error) {
      console.error('Fetch notifications error:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/messages?limit=10`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.error('Fetch messages error:', error);
    }
  };

  const markNotificationRead = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE}/parent-application-system/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Mark notification read error:', error);
    }
  };

  const getGradeColor = (grade: string) => {
    if (grade === 'A') return 'text-green-600 bg-green-100';
    if (grade === 'B') return 'text-blue-600 bg-blue-100';
    if (grade === 'C') return 'text-yellow-600 bg-yellow-100';
    if (grade === 'D') return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getConductColor = (score: number) => {
    if (score >= 36) return 'text-green-600';
    if (score >= 32) return 'text-blue-600';
    if (score >= 28) return 'text-yellow-600';
    if (score >= 24) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Ikibanza cy'Umubyeyi
          </h1>
          <p className="text-gray-600">Kur ikirana abana bawe mu buryo bwuzuye</p>
        </div>

        {/* Children Selector */}
        {children.length > 0 && (
          <div className="mb-6 flex gap-4 overflow-x-auto pb-2">
            {children.map(child => (
              <Card
                key={child.id}
                className={`min-w-[200px] cursor-pointer transition-all ${
                  selectedChild?.id === child.id
                    ? 'border-2 border-purple-500 shadow-lg'
                    : 'hover:shadow-md'
                }`}
                onClick={() => {
                  setSelectedChild(child);
                  fetchChildReport(child.id);
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg">
                      {child.first_name[0]}{child.last_name[0]}
                    </div>
                    <div>
                      <h3 className="font-bold">{child.first_name} {child.last_name}</h3>
                      <p className="text-sm text-gray-600">{child.trade_name} L{child.level_number}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {['overview', 'academic', 'attendance', 'conduct', 'finance', 'notifications', 'messages'].map(tab => (
            <Button
              key={tab}
              onClick={() => setActiveTab(tab)}
              variant={activeTab === tab ? 'default' : 'outline'}
              className={activeTab === tab ? 'bg-gradient-to-r from-purple-500 to-pink-500' : ''}
            >
              {tab === 'overview' && <Users className="w-4 h-4 mr-2" />}
              {tab === 'academic' && <Award className="w-4 h-4 mr-2" />}
              {tab === 'attendance' && <Calendar className="w-4 h-4 mr-2" />}
              {tab === 'conduct' && <AlertCircle className="w-4 h-4 mr-2" />}
              {tab === 'finance' && <DollarSign className="w-4 h-4 mr-2" />}
              {tab === 'notifications' && (
                <>
                  <Bell className="w-4 h-4 mr-2" />
                  {unreadCount > 0 && (
                    <Badge className="ml-1 bg-red-500">{unreadCount}</Badge>
                  )}
                </>
              )}
              {tab === 'messages' && <MessageSquare className="w-4 h-4 mr-2" />}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Gukurura...</p>
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && childReport && (
              <div className="grid md:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-green-400 to-green-500 text-white">
                  <CardContent className="p-6">
                    <Award className="w-8 h-8 mb-2 opacity-80" />
                    <p className="text-sm opacity-90">GPA</p>
                    <p className="text-3xl font-bold">{childReport.academic.gpa.toFixed(2)}</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-400 to-blue-500 text-white">
                  <CardContent className="p-6">
                    <Calendar className="w-8 h-8 mb-2 opacity-80" />
                    <p className="text-sm opacity-90">Kwitabira</p>
                    <p className="text-3xl font-bold">{childReport.attendance.present_days || 0}/{childReport.attendance.total_days || 0}</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-400 to-purple-500 text-white">
                  <CardContent className="p-6">
                    <AlertCircle className="w-8 h-8 mb-2 opacity-80" />
                    <p className="text-sm opacity-90">Imyitwarire</p>
                    <p className="text-3xl font-bold">{selectedChild?.conduct_score || 40}/40</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-400 to-orange-500 text-white">
                  <CardContent className="p-6">
                    <DollarSign className="w-8 h-8 mb-2 opacity-80" />
                    <p className="text-sm opacity-90">Ideni</p>
                    <p className="text-3xl font-bold">{childReport.finance.balance || 0} RWF</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Academic Tab */}
            {activeTab === 'academic' && childReport && (
              <div className="grid md:grid-cols-2 gap-6">
                {childReport.academic.grades.map((grade: any, index: number) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle>{grade.subject}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Ikigereranyo:</span>
                          <span className="font-bold">{grade.avg_marks?.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Amanota:</span>
                          <span className="font-bold">{grade.total_exams}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ntarengwa:</span>
                          <span className="font-bold text-green-600">{grade.highest}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ntoya:</span>
                          <span className="font-bold text-red-600">{grade.lowest}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && selectedChild && (
              <Card>
                <CardHeader>
                  <CardTitle>Kwitabira Amasomo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedChild.recent_attendance?.map((att: any, index: number) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium">{new Date(att.date).toLocaleDateString('rw-RW')}</p>
                          {att.remarks && <p className="text-sm text-gray-600">{att.remarks}</p>}
                        </div>
                        <Badge className={
                          att.status === 'present' ? 'bg-green-500' :
                          att.status === 'late' ? 'bg-yellow-500' : 'bg-red-500'
                        }>
                          {att.status === 'present' ? 'Yitabye' :
                           att.status === 'late' ? 'Yatinze' : 'Ntiyitabye'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Conduct Tab */}
            {activeTab === 'conduct' && selectedChild && (
              <Card>
                <CardHeader>
                  <CardTitle>Imyitwarire</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-lg font-semibold">Amanota:</span>
                      <span className={`text-3xl font-bold ${getConductColor(selectedChild.conduct_score)}`}>
                        {selectedChild.conduct_score}/40
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div
                        className={`h-4 rounded-full ${
                          selectedChild.conduct_score >= 36 ? 'bg-green-500' :
                          selectedChild.conduct_score >= 32 ? 'bg-blue-500' :
                          selectedChild.conduct_score >= 28 ? 'bg-yellow-500' :
                          selectedChild.conduct_score >= 24 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${(selectedChild.conduct_score / 40) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {selectedChild.conduct_records?.map((record: any, index: number) => (
                      <div key={index} className="p-4 border-l-4 border-l-red-500 bg-red-50 rounded">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold">{record.incident_type}</h4>
                          <Badge className="bg-red-500">-{record.points_deducted} pts</Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{record.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(record.created_at).toLocaleString('rw-RW')}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Finance Tab */}
            {activeTab === 'finance' && childReport && (
              <Card>
                <CardHeader>
                  <CardTitle>Amafaranga</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-green-50 rounded">
                      <p className="text-sm text-gray-600">Yishyuwe</p>
                      <p className="text-2xl font-bold text-green-600">
                        {childReport.finance.total_paid || 0} RWF
                      </p>
                    </div>
                    <div className="p-4 bg-red-50 rounded">
                      <p className="text-sm text-gray-600">Ideni</p>
                      <p className="text-2xl font-bold text-red-600">
                        {childReport.finance.balance || 0} RWF
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded">
                      <p className="text-sm text-gray-600">Kwishyura</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {childReport.finance.payment_count || 0}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedChild.recent_payments?.map((payment: any, index: number) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium">{payment.amount_paid} RWF</p>
                          <p className="text-sm text-gray-600">{payment.payment_method}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{new Date(payment.payment_date).toLocaleDateString('rw-RW')}</p>
                          <p className="text-xs text-gray-500">{payment.receipt_number}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Ubutumwa ({unreadCount} ntabwo wasomye)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`p-4 rounded cursor-pointer transition-colors ${
                          notif.is_read ? 'bg-gray-50' : 'bg-blue-50 border-l-4 border-l-blue-500'
                        }`}
                        onClick={() => !notif.is_read && markNotificationRead(notif.id)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold">{notif.title}</h4>
                          <Badge className={
                            notif.urgency === 'high' ? 'bg-red-500' :
                            notif.urgency === 'normal' ? 'bg-blue-500' : 'bg-gray-500'
                          }>
                            {notif.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{notif.message}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(notif.created_at).toLocaleString('rw-RW')}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Messages Tab */}
            {activeTab === 'messages' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Ubutumwa
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {messages.map(msg => (
                      <div key={msg.id} className="p-4 bg-gray-50 rounded">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-bold">{msg.subject}</h4>
                            <p className="text-sm text-gray-600">
                              {msg.sender_name} → {msg.recipient_name}
                            </p>
                          </div>
                          <Badge>{msg.status}</Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{msg.message_body}</p>
                        {msg.student_name && (
                          <p className="text-xs text-gray-500">Umwana: {msg.student_name}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(msg.created_at).toLocaleString('rw-RW')}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EnhancedParentDashboard;
