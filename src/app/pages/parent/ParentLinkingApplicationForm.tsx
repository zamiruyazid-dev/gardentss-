import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Mail, MapPin, Users, BookOpen, Award, Send, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { toast } from 'sonner';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const ParentLinkingApplicationForm = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationCode, setApplicationCode] = useState('');
  const [trades, setTrades] = useState([]);
  const [levels, setLevels] = useState([]);
  
  const [formData, setFormData] = useState({
    parent_name: '',
    parent_phone: '',
    parent_email: '',
    relationship: 'parent',
    child_first_name: '',
    child_last_name: '',
    child_gender: 'Male',
    child_trade_code: '',
    child_level_number: ''
  });

  useEffect(() => {
    fetchTrades();
    fetchLevels();
  }, []);

  const fetchTrades = async () => {
    try {
      const response = await axios.get(`${API_BASE}/trades`);
      if (response.data.success) {
        setTrades(response.data.trades || []);
      }
    } catch (error) {
      console.error('Error fetching trades:', error);
    }
  };

  const fetchLevels = async () => {
    try {
      const response = await axios.get(`${API_BASE}/levels`);
      if (response.data.success) {
        setLevels(response.data.levels || []);
      }
    } catch (error) {
      console.error('Error fetching levels:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.parent_name || !formData.parent_phone || !formData.child_first_name || 
        !formData.child_last_name || !formData.child_trade_code || !formData.child_level_number) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/parent-child-linking-advanced/submit-application`, formData);
      
      if (response.data.success) {
        setApplicationCode(response.data.application_code);
        setSubmitted(true);
        toast.success('✅ Application submitted successfully!');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full"
        >
          <Card className="border-2 border-green-500 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
              <div className="flex items-center justify-center mb-4">
                <CheckCircle className="w-20 h-20" />
              </div>
              <CardTitle className="text-center text-2xl">Application Submitted Successfully!</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
                <h3 className="font-bold text-green-900 text-lg mb-3">📋 Your Application Code</h3>
                <div className="bg-white p-4 rounded border-2 border-green-300">
                  <p className="text-3xl font-mono font-bold text-green-700 text-center tracking-wider">
                    {applicationCode}
                  </p>
                </div>
                <p className="text-sm text-green-700 mt-3 text-center">
                  Save this code to track your application status
                </p>
              </div>

              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  What Happens Next?
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">1</div>
                    <div>
                      <p className="font-semibold text-blue-900">Application Review</p>
                      <p className="text-sm text-blue-700">DOD will review your application within 24-48 hours</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">2</div>
                    <div>
                      <p className="font-semibold text-blue-900">SMS Notification</p>
                      <p className="text-sm text-blue-700">You'll receive an SMS at {formData.parent_phone} with the decision</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">3</div>
                    <div>
                      <p className="font-semibold text-blue-900">Access Granted</p>
                      <p className="text-sm text-blue-700">Once approved, you'll get full access to your child's information</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-yellow-900">Application Details</p>
                    <div className="text-sm text-yellow-800 mt-2 space-y-1">
                      <p><strong>Parent:</strong> {formData.parent_name}</p>
                      <p><strong>Child:</strong> {formData.child_first_name} {formData.child_last_name}</p>
                      <p><strong>Trade:</strong> {formData.child_trade_code}</p>
                      <p><strong>Level:</strong> {formData.child_level_number}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => {
                  setSubmitted(false);
                  setFormData({
                    parent_name: '',
                    parent_phone: '',
                    parent_email: '',
                    relationship: 'parent',
                    child_first_name: '',
                    child_last_name: '',
                    child_gender: 'Male',
                    child_trade_code: '',
                    child_level_number: ''
                  });
                  setStep(1);
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Submit Another Application
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Parent-Child Linking Application
          </h1>
          <p className="text-gray-600">Connect with your child's academic journey at Garden TVET School</p>
        </motion.div>

        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= s ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {s}
                </div>
                {s < 3 && (
                  <div className={`w-24 h-1 ${step > s ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between max-w-2xl mx-auto mt-2 text-sm">
            <span className={step >= 1 ? 'text-blue-600 font-semibold' : 'text-gray-500'}>Parent Info</span>
            <span className={step >= 2 ? 'text-blue-600 font-semibold' : 'text-gray-500'}>Child Info</span>
            <span className={step >= 3 ? 'text-blue-600 font-semibold' : 'text-gray-500'}>Review</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="shadow-2xl border-2">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <CardTitle className="flex items-center gap-2">
                {step === 1 && <><User className="w-6 h-6" /> Parent Information</>}
                {step === 2 && <><Users className="w-6 h-6" /> Child Information</>}
                {step === 3 && <><CheckCircle className="w-6 h-6" /> Review & Submit</>}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <Label className="text-base font-semibold">Full Name *</Label>
                    <Input
                      value={formData.parent_name}
                      onChange={(e) => updateField('parent_name', e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-2 h-12"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-base font-semibold">Phone Number *</Label>
                    <Input
                      value={formData.parent_phone}
                      onChange={(e) => updateField('parent_phone', e.target.value)}
                      placeholder="07XXXXXXXX"
                      className="mt-2 h-12"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">You'll receive SMS notifications on this number</p>
                  </div>
                  <div>
                    <Label className="text-base font-semibold">Email (Optional)</Label>
                    <Input
                      type="email"
                      value={formData.parent_email}
                      onChange={(e) => updateField('parent_email', e.target.value)}
                      placeholder="your.email@example.com"
                      className="mt-2 h-12"
                    />
                  </div>
                  <div>
                    <Label className="text-base font-semibold">Relationship *</Label>
                    <select
                      value={formData.relationship}
                      onChange={(e) => updateField('relationship', e.target.value)}
                      className="w-full mt-2 h-12 border rounded-md px-3"
                      required
                    >
                      <option value="parent">Parent</option>
                      <option value="guardian">Guardian</option>
                      <option value="relative">Relative</option>
                    </select>
                  </div>
                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    Next: Child Information
                  </Button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-base font-semibold">First Name *</Label>
                      <Input
                        value={formData.child_first_name}
                        onChange={(e) => updateField('child_first_name', e.target.value)}
                        placeholder="Child's first name"
                        className="mt-2 h-12"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-base font-semibold">Last Name *</Label>
                      <Input
                        value={formData.child_last_name}
                        onChange={(e) => updateField('child_last_name', e.target.value)}
                        placeholder="Child's last name"
                        className="mt-2 h-12"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-base font-semibold">Gender *</Label>
                    <select
                      value={formData.child_gender}
                      onChange={(e) => updateField('child_gender', e.target.value)}
                      className="w-full mt-2 h-12 border rounded-md px-3"
                      required
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-base font-semibold">Trade *</Label>
                    <select
                      value={formData.child_trade_code}
                      onChange={(e) => updateField('child_trade_code', e.target.value)}
                      className="w-full mt-2 h-12 border rounded-md px-3"
                      required
                    >
                      <option value="">Select Trade</option>
                      {trades.map((trade: any) => (
                        <option key={trade.trade_code} value={trade.trade_code}>
                          {trade.trade_name} ({trade.trade_code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="text-base font-semibold">Level *</Label>
                    <select
                      value={formData.child_level_number}
                      onChange={(e) => updateField('child_level_number', e.target.value)}
                      className="w-full mt-2 h-12 border rounded-md px-3"
                      required
                    >
                      <option value="">Select Level</option>
                      {levels.map((level: any) => (
                        <option key={level.level_number} value={level.level_number}>
                          Level {level.level_number}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      onClick={() => setStep(1)}
                      variant="outline"
                      className="flex-1 h-12"
                    >
                      Back
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      Next: Review
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border-2 border-blue-200">
                    <h3 className="font-bold text-lg mb-4 text-blue-900">Parent Information</h3>
                    <div className="space-y-2 text-sm">
                      <p><strong>Name:</strong> {formData.parent_name}</p>
                      <p><strong>Phone:</strong> {formData.parent_phone}</p>
                      {formData.parent_email && <p><strong>Email:</strong> {formData.parent_email}</p>}
                      <p><strong>Relationship:</strong> {formData.relationship}</p>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg border-2 border-purple-200">
                    <h3 className="font-bold text-lg mb-4 text-purple-900">Child Information</h3>
                    <div className="space-y-2 text-sm">
                      <p><strong>Name:</strong> {formData.child_first_name} {formData.child_last_name}</p>
                      <p><strong>Gender:</strong> {formData.child_gender}</p>
                      <p><strong>Trade:</strong> {formData.child_trade_code}</p>
                      <p><strong>Level:</strong> {formData.child_level_number}</p>
                    </div>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border-2 border-yellow-200">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-semibold mb-1">Important:</p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>Your application will be reviewed by the Director of Discipline (DOD)</li>
                          <li>You'll receive an SMS notification once reviewed</li>
                          <li>Make sure all information is accurate</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      onClick={() => setStep(2)}
                      variant="outline"
                      className="flex-1 h-12"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Send className="w-5 h-5" />
                          Submit Application
                        </span>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
};

export default ParentLinkingApplicationForm;
