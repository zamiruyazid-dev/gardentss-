import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Clock, Search, Filter, Send, Link as LinkIcon, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';

const API_BASE = 'http://localhost:5000/api';

interface DODParentApplicationManagementProps {
  onNavigate?: (page: string) => void;
}

const DODParentApplicationManagement: React.FC<DODParentApplicationManagementProps> = ({ onNavigate }) => {
  const [applications, setApplications] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showManualLink, setShowManualLink] = useState(false);
  const [manualLinkForm, setManualLinkForm] = useState({
    parent_phone: '',
    student_id: '',
    relationship_type: 'parent'
  });

  useEffect(() => {
    fetchApplications();
    fetchStatistics();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/dod/pending-applications?status=${filter}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications);
      }
    } catch (error) {
      console.error('Fetch applications error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/dod/statistics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setStatistics(data.statistics);
      }
    } catch (error) {
      console.error('Fetch statistics error:', error);
    }
  };

  const handleApprove = async (applicationId: number) => {
    if (!confirm('Emeza icyifuzo?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/dod/approve/${applicationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ notes: 'Approved by DOD' })
      });
      
      const data = await res.json();
      if (data.success) {
        alert('✅ ' + data.message);
        fetchApplications();
        fetchStatistics();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Ikibazo cyabaye');
    }
  };

  const handleReject = async () => {
    if (!selectedApp || !rejectionReason.trim()) {
      alert('Andika impamvu yo kwanga!');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/dod/reject/${selectedApp.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rejection_reason: rejectionReason })
      });
      
      const data = await res.json();
      if (data.success) {
        alert('✅ Icyifuzo cyanzwe');
        setShowRejectModal(false);
        setRejectionReason('');
        setSelectedApp(null);
        fetchApplications();
        fetchStatistics();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Ikibazo cyabaye');
    }
  };

  const handleManualLink = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!manualLinkForm.parent_phone || !manualLinkForm.student_id) {
      alert('Uzuza amakuru yose!');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/dod/manual-link`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(manualLinkForm)
      });
      
      const data = await res.json();
      if (data.success) {
        alert('✅ ' + data.message);
        setShowManualLink(false);
        setManualLinkForm({ parent_phone: '', student_id: '', relationship_type: 'parent' });
        fetchApplications();
        fetchStatistics();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Ikibazo cyabaye');
    }
  };

  const filteredApplications = applications.filter(app =>
    app.parent.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.student.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    if (status === 'pending') {
      return <Badge className="bg-yellow-500"><Clock className="w-3 h-3 mr-1" />Tegereza</Badge>;
    }
    if (status === 'approved') {
      return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Byemejwe</Badge>;
    }
    if (status === 'rejected') {
      return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Byanze</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Ibyifuzo by'Ababyeyi
          </h1>
          <p className="text-gray-600">Emeza cyangwa wange ibyifuzo byo guhuza ababyeyi n'abana babo</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-yellow-400 to-yellow-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">Tegereza</p>
                  <p className="text-3xl font-bold">{statistics.pending || 0}</p>
                </div>
                <Clock className="w-12 h-12 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-400 to-green-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Byemejwe</p>
                  <p className="text-3xl font-bold">{statistics.approved || 0}</p>
                </div>
                <CheckCircle className="w-12 h-12 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-400 to-red-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm">Byanze</p>
                  <p className="text-3xl font-bold">{statistics.rejected || 0}</p>
                </div>
                <XCircle className="w-12 h-12 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-400 to-blue-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Uyu Munsi</p>
                  <p className="text-3xl font-bold">{statistics.today || 0}</p>
                </div>
                <TrendingUp className="w-12 h-12 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-400 to-purple-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Byose</p>
                  <p className="text-3xl font-bold">{statistics.total || 0}</p>
                </div>
                <Users className="w-12 h-12 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Shakisha umubyeyi cyangwa umwana..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-2 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => setFilter('pending')}
              variant={filter === 'pending' ? 'default' : 'outline'}
              className={filter === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' : ''}
            >
              <Clock className="w-4 h-4 mr-2" />
              Tegereza
            </Button>
            <Button
              onClick={() => setFilter('approved')}
              variant={filter === 'approved' ? 'default' : 'outline'}
              className={filter === 'approved' ? 'bg-green-500 hover:bg-green-600' : ''}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Byemejwe
            </Button>
            <Button
              onClick={() => setFilter('rejected')}
              variant={filter === 'rejected' ? 'default' : 'outline'}
              className={filter === 'rejected' ? 'bg-red-500 hover:bg-red-600' : ''}
            >
              <XCircle className="w-4 h-4 mr-2" />
              Byanze
            </Button>
          </div>

          <Button
            onClick={() => setShowManualLink(true)}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            Huza Wenyine
          </Button>
        </div>

        {/* Applications List */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" />
              Ibyifuzo ({filteredApplications.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Gukurura...</p>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">Nta byifuzo</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplications.map(app => (
                  <Card key={app.id} className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg">
                              {app.parent.first_name[0]}{app.parent.last_name[0]}
                            </div>
                            <div>
                              <h3 className="font-bold text-lg">{app.parent.full_name}</h3>
                              <p className="text-sm text-gray-600">{app.parent.phone}</p>
                            </div>
                          </div>
                        </div>
                        {getStatusBadge(app.status)}
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                        <h4 className="font-semibold text-blue-900 mb-2">Umwana:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Amazina:</span>
                            <p className="font-medium">{app.student.full_name}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Code:</span>
                            <p className="font-medium">{app.student.code}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Umwuga:</span>
                            <p className="font-medium">{app.student.trade}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Urwego:</span>
                            <p className="font-medium">Level {app.student.level}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                        <div>
                          <span className="text-gray-600">Isano:</span>
                          <p className="font-medium capitalize">{app.relationship}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Match:</span>
                          <p className="font-medium">{app.match_confidence}%</p>
                        </div>
                      </div>

                      {app.additional_info && (
                        <div className="bg-gray-50 rounded p-3 mb-4">
                          <p className="text-sm text-gray-700"><strong>Inyongera:</strong> {app.additional_info}</p>
                        </div>
                      )}

                      {app.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleApprove(app.id)}
                            className="flex-1 bg-green-500 hover:bg-green-600"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Emeza
                          </Button>
                          <Button
                            onClick={() => {
                              setSelectedApp(app);
                              setShowRejectModal(true);
                            }}
                            className="flex-1 bg-red-500 hover:bg-red-600"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Anga
                          </Button>
                        </div>
                      )}

                      {app.status === 'approved' && app.approved_by && (
                        <div className="bg-green-50 border border-green-200 rounded p-3">
                          <p className="text-sm text-green-800">
                            ✅ Byemejwe na: {app.approved_by}
                          </p>
                        </div>
                      )}

                      {app.status === 'rejected' && app.rejection_reason && (
                        <div className="bg-red-50 border border-red-200 rounded p-3">
                          <p className="text-sm text-red-800">
                            <strong>Impamvu:</strong> {app.rejection_reason}
                          </p>
                        </div>
                      )}

                      <p className="text-xs text-gray-500 mt-3">
                        Yoherejwe: {new Date(app.submitted_at).toLocaleString('rw-RW')}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-red-500 text-white">
              <CardTitle>Anga Icyifuzo</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="mb-4">Andika impamvu yo kwanga icyifuzo:</p>
              <textarea
                className="w-full border-2 rounded-md px-3 py-2 focus:border-red-500 focus:outline-none"
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Impamvu..."
              />
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason('');
                    setSelectedApp(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Hagarika
                </Button>
                <Button
                  onClick={handleReject}
                  className="flex-1 bg-red-500 hover:bg-red-600"
                >
                  Emeza Kwanga
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Manual Link Modal */}
      {showManualLink && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5" />
                Huza Wenyine
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleManualLink} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Telefoni y'Umubyeyi *</label>
                  <Input
                    value={manualLinkForm.parent_phone}
                    onChange={(e) => setManualLinkForm({...manualLinkForm, parent_phone: e.target.value})}
                    placeholder="+250788123456"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">ID y'Umwana *</label>
                  <Input
                    type="number"
                    value={manualLinkForm.student_id}
                    onChange={(e) => setManualLinkForm({...manualLinkForm, student_id: e.target.value})}
                    placeholder="123"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Isano *</label>
                  <select
                    className="w-full border-2 rounded-md px-3 py-2 focus:border-purple-500 focus:outline-none"
                    value={manualLinkForm.relationship_type}
                    onChange={(e) => setManualLinkForm({...manualLinkForm, relationship_type: e.target.value})}
                    required
                  >
                    <option value="parent">Umubyeyi</option>
                    <option value="father">Data</option>
                    <option value="mother">Mama</option>
                    <option value="guardian">Umurezi</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      setShowManualLink(false);
                      setManualLinkForm({ parent_phone: '', student_id: '', relationship_type: 'parent' });
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Hagarika
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
                  >
                    <LinkIcon className="w-4 h-4 mr-2" />
                    Huza
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DODParentApplicationManagement;0 text-sm">Byose</p>
                  <p className="text-3xl font-bold">{statistics.total || 0}</p>
                </div>
                <Users className="w-12 h-12 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Shakisha umubyeyi cyangwa umwana..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-2 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => setFilter('pending')}
              variant={filter === 'pending' ? 'default' : 'outline'}
              className={filter === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' : ''}
            >
              <Clock className="w-4 h-4 mr-2" />
              Tegereza
            </Button>
            <Button
              onClick={() => setFilter('approved')}
              variant={filter === 'approved' ? 'default' : 'outline'}
              className={filter === 'approved' ? 'bg-green-500 hover:bg-green-600' : ''}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Byemejwe
            </Button>
            <Button
              onClick={() => setFilter('rejected')}
              variant={filter === 'rejected' ? 'default' : 'outline'}
              className={filter === 'rejected' ? 'bg-red-500 hover:bg-red-600' : ''}
            >
              <XCircle className="w-4 h-4 mr-2" />
              Byanze
            </Button>
          </div>

          <Button
            onClick={() => setShowManualLink(true)}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            Huza Wenyine
          </Button>
        </div>

        {/* Applications List */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" />
              Ibyifuzo ({filteredApplications.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Gukurura...</p>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">Nta byifuzo</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplications.map(app => (
                  <Card key={app.id} className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg">
                              {app.parent.first_name[0]}{app.parent.last_name[0]}
                            </div>
                            <div>
                              <h3 className="font-bold text-lg">{app.parent.full_name}</h3>
                              <p className="text-sm text-gray-600">{app.parent.phone}</p>
                            </div>
                          </div>
                        </div>
                        {getStatusBadge(app.status)}
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                        <h4 className="font-semibold text-blue-900 mb-2">Umwana:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Amazina:</span>
                            <p className="font-medium">{app.student.full_name}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Code:</span>
                            <p className="font-medium">{app.student.code}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Umwuga:</span>
                            <p className="font-medium">{app.student.trade}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Urwego:</span>
                            <p className="font-medium">Level {app.student.level}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                        <div>
                          <span className="text-gray-600">Isano:</span>
                          <p className="font-medium capitalize">{app.relationship}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Match:</span>
                          <p className="font-medium">{app.match_confidence}%</p>
                        </div>
                      </div>

                      {app.additional_info && (
                        <div className="bg-gray-50 rounded p-3 mb-4">
                          <p className="text-sm text-gray-700"><strong>Inyongera:</strong> {app.additional_info}</p>
                        </div>
                      )}

                      {app.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleApprove(app.id)}
                            className="flex-1 bg-green-500 hover:bg-green-600"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Emeza
                          </Button>
                          <Button
                            onClick={() => {
                              setSelectedApp(app);
                              setShowRejectModal(true);
                            }}
                            className="flex-1 bg-red-500 hover:bg-red-600"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Anga
                          </Button>
                        </div>
                      )}

                      {app.status === 'approved' && app.approved_by && (
                        <div className="bg-green-50 border border-green-200 rounded p-3">
                          <p className="text-sm text-green-800">
                            ✅ Byemejwe na: {app.approved_by}
                          </p>
                        </div>
                      )}

                      {app.status === 'rejected' && app.rejection_reason && (
                        <div className="bg-red-50 border border-red-200 rounded p-3">
                          <p className="text-sm text-red-800">
                            <strong>Impamvu:</strong> {app.rejection_reason}
                          </p>
                        </div>
                      )}

                      <p className="text-xs text-gray-500 mt-3">
                        Yoherejwe: {new Date(app.submitted_at).toLocaleString('rw-RW')}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-red-500 text-white">
              <CardTitle>Anga Icyifuzo</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="mb-4">Andika impamvu yo kwanga icyifuzo:</p>
              <textarea
                className="w-full border-2 rounded-md px-3 py-2 focus:border-red-500 focus:outline-none"
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Impamvu..."
              />
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason('');
                    setSelectedApp(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Hagarika
                </Button>
                <Button
                  onClick={handleReject}
                  className="flex-1 bg-red-500 hover:bg-red-600"
                >
                  Emeza Kwanga
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Manual Link Modal */}
      {showManualLink && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5" />
                Huza Wenyine
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleManualLink} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Telefoni y'Umubyeyi *</label>
                  <Input
                    value={manualLinkForm.parent_phone}
                    onChange={(e) => setManualLinkForm({...manualLinkForm, parent_phone: e.target.value})}
                    placeholder="+250788123456"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">ID y'Umwana *</label>
                  <Input
                    type="number"
                    value={manualLinkForm.student_id}
                    onChange={(e) => setManualLinkForm({...manualLinkForm, student_id: e.target.value})}
                    placeholder="123"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Isano *</label>
                  <select
                    className="w-full border-2 rounded-md px-3 py-2 focus:border-purple-500 focus:outline-none"
                    value={manualLinkForm.relationship_type}
                    onChange={(e) => setManualLinkForm({...manualLinkForm, relationship_type: e.target.value})}
                    required
                  >
                    <option value="parent">Umubyeyi</option>
                    <option value="father">Data</option>
                    <option value="mother">Mama</option>
                    <option value="guardian">Umurezi</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      setShowManualLink(false);
                      setManualLinkForm({ parent_phone: '', student_id: '', relationship_type: 'parent' });
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Hagarika
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
                  >
                    <LinkIcon className="w-4 h-4 mr-2" />
                    Huza
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DODParentApplicationManagement;
