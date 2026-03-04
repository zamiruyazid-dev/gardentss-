import React, { useState, useEffect } from 'react';
import { UserPlus, Search, CheckCircle, XCircle, Clock, AlertCircle, Send, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';

const API_BASE = 'http://localhost:5000/api';

interface ParentApplicationFormProps {
  onSuccess?: () => void;
}

const ParentApplicationForm: React.FC<ParentApplicationFormProps> = ({ onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [trades, setTrades] = useState<any[]>([]);
  const [levels, setLevels] = useState<number[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  
  const [form, setForm] = useState({
    student_first_name: '',
    student_last_name: '',
    student_gender: 'Male',
    trade_name: '',
    level_number: '',
    relationship_type: 'parent',
    additional_info: ''
  });

  useEffect(() => {
    fetchTradesLevels();
    fetchMyApplications();
  }, []);

  const fetchTradesLevels = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/trades-levels`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTrades(data.trades);
        setLevels(data.levels);
      }
    } catch (error) {
      console.error('Fetch trades/levels error:', error);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/my-applications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMyApplications(data.applications);
      }
    } catch (error) {
      console.error('Fetch applications error:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.student_first_name || !form.student_last_name || !form.trade_name || !form.level_number) {
      alert('Uzuza amakuru yose akenewe!');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/parent-application-system/submit-application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      
      const data = await res.json();
      
      if (data.success) {
        alert('✅ ' + data.message);
        setForm({
          student_first_name: '',
          student_last_name: '',
          student_gender: 'Male',
          trade_name: '',
          level_number: '',
          relationship_type: 'parent',
          additional_info: ''
        });
        setStep(1);
        fetchMyApplications();
        if (onSuccess) onSuccess();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Ikibazo cyabaye. Ongera ugerageze.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'pending') {
      return (
        <Badge className="bg-yellow-500 text-white">
          <Clock className="w-3 h-3 mr-1" />
          Tegereza
        </Badge>
      );
    }
    if (status === 'approved') {
      return (
        <Badge className="bg-green-500 text-white">
          <CheckCircle className="w-3 h-3 mr-1" />
          Byemejwe
        </Badge>
      );
    }
    if (status === 'rejected') {
      return (
        <Badge className="bg-red-500 text-white">
          <XCircle className="w-3 h-3 mr-1" />
          Byanze
        </Badge>
      );
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'pending') return 'border-l-yellow-500';
    if (status === 'approved') return 'border-l-green-500';
    if (status === 'rejected') return 'border-l-red-500';
    return 'border-l-gray-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Guhuza Umwana
          </h1>
          <p className="text-gray-600">Ohereza icyifuzo cyo guhuza umwana wawe</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Application Form */}
          <Card className="shadow-xl border-t-4 border-t-blue-500">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-6 h-6" />
                Icyifuzo Gishya
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Step 1: Student Info */}
                {step === 1 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 font-bold mb-2">
                        1
                      </div>
                      <h3 className="font-semibold text-lg">Amakuru y'Umwana</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Izina rya Mbere *</label>
                        <Input
                          value={form.student_first_name}
                          onChange={(e) => setForm({...form, student_first_name: e.target.value})}
                          placeholder="Jean"
                          required
                          className="border-2 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Izina rya Kabiri *</label>
                        <Input
                          value={form.student_last_name}
                          onChange={(e) => setForm({...form, student_last_name: e.target.value})}
                          placeholder="Mugabo"
                          required
                          className="border-2 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Igitsina *</label>
                      <select
                        className="w-full border-2 rounded-md px-3 py-2 focus:border-blue-500 focus:outline-none"
                        value={form.student_gender}
                        onChange={(e) => setForm({...form, student_gender: e.target.value})}
                        required
                      >
                        <option value="Male">Gabo</option>
                        <option value="Female">Gore</option>
                      </select>
                    </div>

                    <Button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                      disabled={!form.student_first_name || !form.student_last_name}
                    >
                      Komeza <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                )}

                {/* Step 2: Trade & Level */}
                {step === 2 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 text-purple-600 font-bold mb-2">
                        2
                      </div>
                      <h3 className="font-semibold text-lg">Umwuga n'Urwego</h3>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Umwuga *</label>
                      <select
                        className="w-full border-2 rounded-md px-3 py-2 focus:border-purple-500 focus:outline-none"
                        value={form.trade_name}
                        onChange={(e) => setForm({...form, trade_name: e.target.value})}
                        required
                      >
                        <option value="">Hitamo umwuga...</option>
                        {trades.map(t => (
                          <option key={t.code} value={t.name}>{t.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Urwego *</label>
                      <select
                        className="w-full border-2 rounded-md px-3 py-2 focus:border-purple-500 focus:outline-none"
                        value={form.level_number}
                        onChange={(e) => setForm({...form, level_number: e.target.value})}
                        required
                      >
                        <option value="">Hitamo urwego...</option>
                        {levels.map(l => (
                          <option key={l} value={l}>Level {l}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={() => setStep(1)}
                        variant="outline"
                        className="flex-1"
                      >
                        Subira Inyuma
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setStep(3)}
                        className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                        disabled={!form.trade_name || !form.level_number}
                      >
                        Komeza <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 3: Relationship & Submit */}
                {step === 3 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pink-100 text-pink-600 font-bold mb-2">
                        3
                      </div>
                      <h3 className="font-semibold text-lg">Isano n'Inyongera</h3>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Isano *</label>
                      <select
                        className="w-full border-2 rounded-md px-3 py-2 focus:border-pink-500 focus:outline-none"
                        value={form.relationship_type}
                        onChange={(e) => setForm({...form, relationship_type: e.target.value})}
                        required
                      >
                        <option value="parent">Umubyeyi</option>
                        <option value="father">Data</option>
                        <option value="mother">Mama</option>
                        <option value="guardian">Umurezi</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Inyongera (Optional)</label>
                      <textarea
                        className="w-full border-2 rounded-md px-3 py-2 focus:border-pink-500 focus:outline-none"
                        rows={3}
                        value={form.additional_info}
                        onChange={(e) => setForm({...form, additional_info: e.target.value})}
                        placeholder="Andika inyongera..."
                      />
                    </div>

                    {/* Summary */}
                    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200">
                      <CardContent className="p-4">
                        <h4 className="font-semibold mb-2 text-blue-900">Incamake:</h4>
                        <div className="space-y-1 text-sm">
                          <p><strong>Umwana:</strong> {form.student_first_name} {form.student_last_name}</p>
                          <p><strong>Igitsina:</strong> {form.student_gender === 'Male' ? 'Gabo' : 'Gore'}</p>
                          <p><strong>Umwuga:</strong> {form.trade_name}</p>
                          <p><strong>Urwego:</strong> Level {form.level_number}</p>
                          <p><strong>Isano:</strong> {form.relationship_type}</p>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={() => setStep(2)}
                        variant="outline"
                        className="flex-1"
                      >
                        Subira Inyuma
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                        disabled={loading}
                      >
                        {loading ? 'Gukurura...' : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Ohereza Icyifuzo
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          {/* My Applications */}
          <Card className="shadow-xl border-t-4 border-t-purple-500">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <CardTitle className="flex items-center gap-2">
                <Search className="w-6 h-6" />
                Ibyifuzo Byawe
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {myApplications.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Nta byifuzo</p>
                  <p className="text-sm text-gray-400 mt-2">Ohereza icyifuzo cyo guhuza umwana</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  {myApplications.map(app => (
                    <Card key={app.id} className={`border-l-4 ${getStatusColor(app.status)} hover:shadow-lg transition-shadow`}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-bold text-lg">{app.student.full_name}</h4>
                            <p className="text-sm text-gray-600">{app.student.code}</p>
                          </div>
                          {getStatusBadge(app.status)}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                          <div>
                            <span className="text-gray-600">Umwuga:</span>
                            <p className="font-medium">{app.student.trade}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Urwego:</span>
                            <p className="font-medium">Level {app.student.level}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Igitsina:</span>
                            <p className="font-medium">{app.student.gender === 'Male' ? 'Gabo' : 'Gore'}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Isano:</span>
                            <p className="font-medium capitalize">{app.relationship}</p>
                          </div>
                        </div>

                        {app.status === 'approved' && (
                          <div className="bg-green-50 border border-green-200 rounded p-3 mb-2">
                            <p className="text-sm text-green-800">
                              ✅ <strong>Byemejwe!</strong> Ubu ushobora kureba amakuru y'umwana wawe.
                            </p>
                            {app.approved_by && (
                              <p className="text-xs text-green-700 mt-1">
                                Byemejwe na: {app.approved_by.name} ({app.approved_by.role})
                              </p>
                            )}
                          </div>
                        )}

                        {app.status === 'rejected' && app.rejection_reason && (
                          <div className="bg-red-50 border border-red-200 rounded p-3 mb-2">
                            <p className="text-sm text-red-800">
                              <strong>Impamvu:</strong> {app.rejection_reason}
                            </p>
                          </div>
                        )}

                        {app.status === 'pending' && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-2">
                            <p className="text-sm text-yellow-800">
                              ⏳ Icyifuzo kiri mu gutegereza kwemezwa n'ubuyobozi.
                            </p>
                          </div>
                        )}

                        <p className="text-xs text-gray-500 mt-2">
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
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ParentApplicationForm;
