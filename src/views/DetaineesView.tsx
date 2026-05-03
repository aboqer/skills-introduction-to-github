import React, { useState, useEffect } from 'react';
import { 
  Users, Shield, FileText, Activity, Clock, Search, 
  Plus, Save, X, AlertTriangle, CheckCircle, UserCheck, 
  MapPin, Briefcase, Fingerprint, Camera, MoreVertical,
  ArrowRight, FileBadge, Gavel
} from 'lucide-react';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { CameraInput } from '../components/ui/CameraInput';

// --- Types ---

type PersonType = 'military' | 'civilian';
type CaseStatus = 'initial_investigation' | 'under_procedure' | 'transferred' | 'joint_operation' | 'closed_released';
type TransferDestination = 
  | 'joint_operations'
  | 'state_security'
  | 'military_intel'
  | 'military_investigations'
  | 'military_security'
  | 'criminal_investigation'
  | 'security_admin';

interface Detainee {
  id: string;
  caseNumber: string;
  createdAt: string;
  recordedBy: string; // Implicitly logged
  
  // Person Details
  personType: PersonType;
  fullName: string;
  idNumber?: string;
  nationality?: string;
  phone?: string;
  
  // Military Specifics
  militaryNumber?: string;
  rank?: string;
  unit?: string;
  lastDutyDate?: string;
  
  // Common Details
  address?: string;
  region?: string;
  jobTitle?: string;
  employer?: string;
  
  // Case Details
  accusation: string;
  items: DetainedItem[];
  
  // Status & Transfer
  status: CaseStatus;
  transferDestination?: TransferDestination;
  transferNotes?: string;
  
  // Timeline
  timeline: TimelineEvent[];
}

interface DetainedItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
}

interface TimelineEvent {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details?: string;
}

// --- Constants ---

const STATUS_OPTIONS: { value: CaseStatus; label: string; color: string }[] = [
  { value: 'initial_investigation', label: 'تحقيق أولي', color: 'blue' },
  { value: 'under_procedure', label: 'تحت الإجراء', color: 'yellow' },
  { value: 'transferred', label: 'محول', color: 'purple' },
  { value: 'joint_operation', label: 'مشترك', color: 'indigo' },
  { value: 'closed_released', label: 'مغلق / مفرج عنه', color: 'green' },
];

const TRANSFER_DESTINATIONS: { value: TransferDestination; label: string }[] = [
  { value: 'joint_operations', label: 'العمليات المشتركة' },
  { value: 'state_security', label: 'جهاز أمن الدولة' },
  { value: 'military_intel', label: 'الاستخبارات العسكرية' },
  { value: 'military_investigations', label: 'المباحث العسكرية' },
  { value: 'military_security', label: 'الأمن العسكري' },
  { value: 'criminal_investigation', label: 'البحث الجنائي' },
  { value: 'security_admin', label: 'إدارة الأمن' },
];

const MOCK_USER = "الرقيب أحمد محمد"; // Simulating logged-in user

// --- Components ---

export default function DetaineesView() {
  const [detainees, setDetainees] = useState<Detainee[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const initialFormState: Partial<Detainee> = {
    personType: 'civilian',
    items: [],
    timeline: [],
    status: 'initial_investigation',
    recordedBy: MOCK_USER,
  };
  const [formData, setFormData] = useState<Partial<Detainee>>(initialFormState);

  // Load data on mount (Mocking API call)
  useEffect(() => {
    const stored = localStorage.getItem('isms_detainees');
    if (stored) {
      setDetainees(JSON.parse(stored));
    } else {
      // Seed data if empty
      const seed: Detainee[] = [];
      setDetainees(seed);
    }
  }, []);

  // Save to local storage whenever changes occur
  useEffect(() => {
    localStorage.setItem('isms_detainees', JSON.stringify(detainees));
  }, [detainees]);

  const handleOpenModal = (id?: string) => {
    if (id) {
      const existing = detainees.find(d => d.id === id);
      if (existing) {
        setFormData({ ...existing });
        setEditingId(id);
      }
    } else {
      setFormData({ ...initialFormState, createdAt: new Date().toISOString() });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!formData.fullName || !formData.accusation) {
      alert('يرجى تعبئة الاسم وسبب التوقيف على الأقل');
      return;
    }

    const newTimelineEvent: TimelineEvent = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      action: editingId ? 'تعديل السجل' : 'إنشاء سجل جديد',
      actor: MOCK_USER,
      details: editingId ? 'تم تحديث بيانات الموقوف' : 'تم توثيق حالة الضبط الأولية'
    };

    const updatedTimeline = editingId 
      ? [...(formData.timeline || []), newTimelineEvent]
      : [newTimelineEvent];

    const record: Detainee = {
      ...formData,
      id: editingId || Date.now().toString(),
      caseNumber: editingId ? (formData.caseNumber || '') : `DET-${new Date().getFullYear()}-${String(detainees.length + 1).padStart(4, '0')}`,
      timeline: updatedTimeline,
      createdAt: formData.createdAt || new Date().toISOString(),
    } as Detainee;

    if (editingId) {
      setDetainees(prev => prev.map(d => d.id === editingId ? record : d));
    } else {
      setDetainees(prev => [record, ...prev]);
    }
    handleCloseModal();
  };

  const handleAddItem = () => {
    const newItem: DetainedItem = { id: Date.now().toString(), name: '', description: '', quantity: 1 };
    setFormData(prev => ({ ...prev, items: [...(prev.items || []), newItem] }));
  };

  const handleUpdateItem = (index: number, field: keyof DetainedItem, value: any) => {
    const newItems = [...(formData.items || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const handleRemoveItem = (index: number) => {
    const newItems = (formData.items || []).filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const filteredDetainees = detainees.filter(d => {
    const matchesSearch = d.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.caseNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || d.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Stats
  const stats = {
    total: detainees.length,
    active: detainees.filter(d => d.status !== 'closed_released').length,
    transferred: detainees.filter(d => d.status === 'transferred').length,
    joint: detainees.filter(d => d.status === 'joint_operation').length,
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen text-right" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-700" />
            نظام الموقوفين وقضايا الضبط
          </h1>
          <p className="text-gray-500 mt-2 mr-11">توثيق إجراءات الضبط، التحقيقات، والتحويلات بين الأجهزة الأمنية</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2 shadow-lg">
          <Plus className="w-5 h-5" />
          تسجيل حالة جديدة
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-r-4 border-r-blue-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">إجمالي القضايا</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <FileBadge className="w-10 h-10 text-blue-100 bg-blue-50 p-2 rounded-full" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-r-4 border-r-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">قيد الإجراء</p>
                <p className="text-3xl font-bold text-gray-900">{stats.active}</p>
              </div>
              <Activity className="w-10 h-10 text-yellow-100 bg-yellow-50 p-2 rounded-full" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-r-4 border-r-purple-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">محول لجهات أخرى</p>
                <p className="text-3xl font-bold text-gray-900">{stats.transferred}</p>
              </div>
              <ArrowRight className="w-10 h-10 text-purple-100 bg-purple-50 p-2 rounded-full" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-r-4 border-r-indigo-600">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">قضايا مشتركة</p>
                <p className="text-3xl font-bold text-gray-900">{stats.joint}</p>
              </div>
              <Users className="w-10 h-10 text-indigo-100 bg-indigo-50 p-2 rounded-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input 
                placeholder="بحث بالاسم، رقم القضية، الهوية..." 
                className="pr-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full md:w-48"
            >
              <option value="all">كل الحالات</option>
              {STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-gray-100 text-gray-700 font-semibold">
              <tr>
                <th className="p-4">رقم القضية</th>
                <th className="p-4">اسم الموقوف</th>
                <th className="p-4">النوع</th>
                <th className="p-4">التهمة/السبب</th>
                <th className="p-4">الحالة الحالية</th>
                <th className="p-4">الجهة المحول إليها</th>
                <th className="p-4">تاريخ الضبط</th>
                <th className="p-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredDetainees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    لا توجد سجلات مطابقة
                  </td>
                </tr>
              ) : (
                filteredDetainees.map((detainee) => (
                  <tr key={detainee.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono font-medium text-blue-700">{detainee.caseNumber}</td>
                    <td className="p-4 font-bold text-gray-900">{detainee.fullName}</td>
                    <td className="p-4">
                      <Badge color={detainee.personType === 'military' ? 'red' : 'gray'}>
                        {detainee.personType === 'military' ? 'عسكري' : 'مدني'}
                      </Badge>
                    </td>
                    <td className="p-4 max-w-xs truncate text-gray-600">{detainee.accusation}</td>
                    <td className="p-4">
                      <Badge color={STATUS_OPTIONS.find(s => s.value === detainee.status)?.color || 'gray'}>
                        {STATUS_OPTIONS.find(s => s.value === detainee.status)?.label}
                      </Badge>
                    </td>
                    <td className="p-4 text-gray-600">
                      {detainee.transferDestination 
                        ? TRANSFER_DESTINATIONS.find(d => d.value === detainee.transferDestination)?.label 
                        : '-'}
                    </td>
                    <td className="p-4 text-gray-500 dir-ltr text-right">
                      {new Date(detainee.createdAt).toLocaleDateString('ar-SA')}
                    </td>
                    <td className="p-4">
                      <Button variant="outline" size="sm" onClick={() => handleOpenModal(detainee.id)}>
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Form */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingId ? `تعديل قضية: ${formData.caseNumber}` : 'تسجيل حالة ضبط جديدة'} size="large">
        <div className="space-y-6 max-h-[80vh] overflow-y-auto p-2">
          
          {/* Section 1: Basic Info & Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50 p-4 rounded-lg border border-blue-100">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">نوع الشخص</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, personType: 'civilian' })}
                  className={`flex-1 py-2 px-4 rounded-md border flex items-center justify-center gap-2 ${formData.personType === 'civilian' ? 'bg-white border-blue-500 text-blue-700 shadow-sm' : 'bg-gray-100 border-transparent text-gray-600'}`}
                >
                  <UserCheck className="w-5 h-5" /> مدني
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, personType: 'military' })}
                  className={`flex-1 py-2 px-4 rounded-md border flex items-center justify-center gap-2 ${formData.personType === 'military' ? 'bg-red-50 border-red-500 text-red-700 shadow-sm' : 'bg-gray-100 border-transparent text-gray-600'}`}
                >
                  <Shield className="w-5 h-5" /> عسكري
                </button>
              </div>
            </div>

            <Input 
              label="الاسم الرباعي" 
              value={formData.fullName || ''} 
              onChange={e => setFormData({ ...formData, fullName: e.target.value })} 
              required
              className="col-span-2"
            />

            {formData.personType === 'military' ? (
              <>
                <Input label="الرقم العسكري" value={formData.militaryNumber || ''} onChange={e => setFormData({ ...formData, militaryNumber: e.target.value })} />
                <Input label="الرتبة" value={formData.rank || ''} onChange={e => setFormData({ ...formData, rank: e.target.value })} />
                <Input label="الوحدة" value={formData.unit || ''} onChange={e => setFormData({ ...formData, unit: e.target.value })} />
                <Input label="تاريخ آخر دوام" type="date" value={formData.lastDutyDate || ''} onChange={e => setFormData({ ...formData, lastDutyDate: e.target.value })} />
              </>
            ) : (
              <>
                <Input label="رقم الهوية / الإقامة" value={formData.idNumber || ''} onChange={e => setFormData({ ...formData, idNumber: e.target.value })} />
                <Input label="الجنسية" value={formData.nationality || ''} onChange={e => setFormData({ ...formData, nationality: e.target.value })} />
                <Input label="رقم الهاتف" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                <div className="flex items-end gap-2">
                   <Input label="صورة الهوية" type="text" placeholder="مسار الصورة" readOnly className="flex-1" />
                   <CameraInput onCapture={(img) => console.log("Captured", img)} className="mb-2" />
                </div>
              </>
            )}
          </div>

          {/* Section 2: Address & Work */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-2 font-semibold text-gray-700 border-b pb-2">بيانات السكن والعمل</div>
            <Input label="المنطقة" value={formData.region || ''} onChange={e => setFormData({ ...formData, region: e.target.value })} icon={<MapPin className="w-4 h-4"/>} />
            <Input label="العنوان التفصيلي" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} />
            <Input label="المسمى الوظيفي" value={formData.jobTitle || ''} onChange={e => setFormData({ ...formData, jobTitle: e.target.value })} icon={<Briefcase className="w-4 h-4"/>} />
            <Input label="جهة العمل" value={formData.employer || ''} onChange={e => setFormData({ ...formData, employer: e.target.value })} />
          </div>

          {/* Section 3: Accusation & Items */}
          <div className="bg-red-50 p-4 rounded-lg border border-red-100">
            <div className="flex items-center gap-2 mb-3 text-red-800 font-bold">
              <Gavel className="w-5 h-5" />
              <span>حيثيات الضبط والمضبوطات</span>
            </div>
            <TextArea 
              label="التهمة أو القرينة (سبب التوقيف)" 
              value={formData.accusation || ''} 
              onChange={e => setFormData({ ...formData, accusation: e.target.value })} 
              rows={3}
              required
              className="mb-4"
            />
            
            <div className="mb-2 flex justify-between items-center">
              <label className="text-sm font-medium text-gray-700">المضبوطات</label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
                <Plus className="w-4 h-4" /> إضافة عنصر
              </Button>
            </div>
            <div className="space-y-2">
              {(formData.items || []).map((item, idx) => (
                <div key={item.id} className="flex gap-2 items-start bg-white p-2 rounded border">
                  <Input placeholder="اسم العنصر" value={item.name} onChange={e => handleUpdateItem(idx, 'name', e.target.value)} className="flex-1" />
                  <Input placeholder="وصف" value={item.description} onChange={e => handleUpdateItem(idx, 'description', e.target.value)} className="flex-1" />
                  <Input type="number" placeholder="العدد" value={item.quantity} onChange={e => handleUpdateItem(idx, 'quantity', parseInt(e.target.value))} className="w-20" />
                  <Button variant="danger" size="sm" onClick={() => handleRemoveItem(idx)}><X className="w-4 h-4"/></Button>
                </div>
              ))}
              {(formData.items?.length === 0) && <p className="text-xs text-gray-500 italic">لا توجد مضبوطات مسجلة</p>}
            </div>
          </div>

          {/* Section 4: Status & Transfer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border">
             <div className="col-span-2 font-semibold text-gray-700 border-b pb-2">حالة الإجراء والتحويل</div>
             
             <div className="col-span-2">
               <Select 
                 label="حالة الملف الحالية" 
                 value={formData.status} 
                 onChange={e => setFormData({ ...formData, status: e.target.value as CaseStatus })}
               >
                 {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
               </Select>
             </div>

             {(formData.status === 'transferred' || formData.status === 'joint_operation') && (
               <div className="col-span-2 animate-fade-in">
                 <Select 
                   label="تم التحويل إلى / الجهة المشاركة" 
                   value={formData.transferDestination || ''} 
                   onChange={e => setFormData({ ...formData, transferDestination: e.target.value as TransferDestination })}
                   required
                 >
                   <option value="">اختر الجهة...</option>
                   {TRANSFER_DESTINATIONS.map(dest => <option key={dest.value} value={dest.value}>{dest.label}</option>)}
                 </Select>
                 <TextArea 
                    label="ملاحظات التحويل" 
                    value={formData.transferNotes || ''} 
                    onChange={e => setFormData({ ...formData, transferNotes: e.target.value })} 
                    rows={2}
                    className="mt-2"
                 />
               </div>
             )}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleCloseModal}>إلغاء</Button>
            <Button onClick={handleSave} className="flex items-center gap-2">
              <Save className="w-4 h-4" /> حفظ السجل
            </Button>
          </div>

        </div>
      </Modal>
    </div>
  );
}

// Helper Component for TextArea since it wasn't in the previous UI kit snippet
const TextArea = ({ label, value, onChange, rows = 3, className = "", placeholder = "", required = false }: any) => (
  <div className={`mb-3 ${className}`}>
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>}
    <textarea
      rows={rows}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
    />
  </div>
);
