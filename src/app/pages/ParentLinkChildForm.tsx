import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Link as LinkIcon, User, Phone, AlertCircle, CheckCircle, 
  Loader2, ArrowLeft, ArrowRight, Building, Search
} from 'lucide-react';

interface ParentLinkChildFormProps {
  onNavigate: (page: string) => void;
}

interface FormData {
  studentCode: string;
  relationship: string;
}

const RELATIONSHIP_OPTIONS = [
  { value: 'father', label: 'Father / Papa' },
  { value: 'mother', label: 'Mother / Mama' },
  { value: 'guardian', label: 'Guardian / Umugari' },
  { value: 'other', label: 'Other / Ibindi' }
];

const ParentLinkChildForm: React.FC<ParentLinkChildFormProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState<FormData>({
    studentCode: '',
    relationship: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [linkedChildren, setLinkedChildren] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.studentCode || !formData.relationship) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Get the token from localStorage/sessionStorage
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/parent-child-links/link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          student_identifier: formData.studentCode,
          relationship: formData.relationship
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess('Child linked successfully! Redirecting to dashboard...');
        
        // Fetch linked children
        await fetchLinkedChildren();
        
        setTimeout(() => {
          onNavigate('dashboard-parent');
        }, 2000);
      } else {
        setError(data.message || 'Failed to link child. Please check the student code and try again.');
      }
    } catch (err) {
      console.error('Link error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchLinkedChildren = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/parent-dashboard/my-children', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setLinkedChildren(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching children:', err);
    }
  };

  const handleSkipAndGoToDashboard = () => {
    onNavigate('dashboard-parent');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 rounded-full mb-4 backdrop-blur-sm">
            <LinkIcon className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white mb-2">Link Your Child</h1>
          <p className="text-violet-100 text-lg">Huza numwana wawe</p>
        </motion.div>

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-6"
        >
          <p className="text-white text-sm text-center">
            To view your child's academic information, grades, attendance, and more, 
            you need to link their account to yours.
          </p>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Enter Student Information
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Student Code */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Student Code / Kode y'Umunyeshuri
                </label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="studentCode"
                    value={formData.studentCode}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all text-lg font-mono"
                    placeholder="e.g., SOD2024001"
                    required
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the student's unique code or username
                </p>
              </div>

              {/* Relationship */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Relationship / Ubucuti
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
                  <select
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all text-lg appearance-none bg-white"
                    required
                  >
                    <option value="">Select relationship</option>
                    {RELATIONSHIP_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Error Message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    <p className="text-red-700 font-medium">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Success Message */}
              <AnimatePresence>
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r-xl flex items-center gap-3"
                  >
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <p className="text-green-700 font-medium">{success}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:from-violet-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Linking...
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-5 h-5" />
                    Link Child / Huza Umwana
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">OR</span>
              </div>
            </div>

            {/* Skip Button */}
            <button
              onClick={handleSkipAndGoToDashboard}
              className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl font-bold text-lg hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
            >
              Skip for now / Surikirana
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Help Section */}
          <div className="px-8 py-6 bg-gray-50 border-t">
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-sm text-blue-800 font-medium mb-2">
                Need help finding the student code?
              </p>
              <p className="text-xs text-blue-600">
                Contact the school administration or ask your child for their login code. 
                You can also link multiple children after accessing your dashboard.
              </p>
            </div>
          </div>

          {/* Back Button */}
          <div className="px-8 py-4 border-t">
            <button
              onClick={() => onNavigate('home')}
              className="w-full text-center text-gray-500 hover:text-gray-700 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ParentLinkChildForm;
