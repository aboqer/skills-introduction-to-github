import React, { useState } from 'react';
import { FileCheck, Plus, Camera, User, Car, FileText, BadgeCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, TextArea, Select } from '../components/ui/Input';
import { CameraInput } from '../components/ui/CameraInput';
import { Modal } from '../components/ui/Modal';
import { DataTable } from '../components/ui/DataTable';
import { Badge } from '../components/ui/Badge';
import { Commitment } from '../types';
import { commitmentService } from '../services/commitmentService';
import { formatDate } from '../lib/utils';

const CommitmentsView: React.FC = () => {
  const [commitments, setCommitments] = useState<Commitment[]>(commitmentService.getAll());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCommitment, setEditingCommitment] = useState<Commitment | null>(null);
  const [viewingCommitment, setViewingCommitment] = useState<Commitment | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    commitmentNumber: '',
    commitmentDate: new Date().toISOString().split('T')[0],
    personName: '',
    personIdNumber: '',
    personPhone: '',
    nationality: '',
    vehiclePlate: '',
    vehicleType: '',
    vehicleColor: '',
    vehicleModel: '',
    commitmentType: 'other' as Commitment['commitmentType'],
    notes: '',
    officerName: '',
    receiverAssistant: '',
    attachment: '',
    status: 'active' as Commitment['status'],
  });

  const resetForm = () => {
    setFormData({
      commitmentNumber: commitmentService.generateCommitmentNumber(),
      commitmentDate: new Date().toISOString().split('T')[0],
      personName: '',
      personIdNumber: '',
      personPhone: '',
      nationality: '',
      vehiclePlate: '',
      vehicleType: '',
      vehicleColor: '',
      vehicleModel: '',
      commitmentType: 'other',
      notes: '',
      officerName: '',
      receiverAssistant: '',
      attachment: '',
      status: 'active',
    });
    setEditingCommitment(null);
  };

  const handleOpenModal = (commitment?: Commitment) => {
    if (commitment) {
      setEditingCommitment(commitment);
      setFormData({
        commitmentNumber: commitment.commitmentNumber,
        commitmentDate: commitment.commitmentDate,
        personName: commitment.personName,
        personIdNumber: commitment.personIdNumber,
        personPhone: commitment.personPhone || '',
        nationality: commitment.nationality || '',
        vehiclePlate: commitment.vehiclePlate || '',
        vehicleType: commitment.vehicleType || '',
        vehicleColor: commitment.vehicleColor || '',
        vehicleModel: commitment.vehicleModel || '',
        commitmentType: commitment.commitmentType,
        notes: commitment.notes || '',
        officerName: commitment.officerName,
        receiverAssistant: commitment.receiverAssistant || '',
        attachment: commitment.attachment || '',
        status: commitment.status,
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingCommitment) {
      commitmentService.update(editingCommitment.id, formData);
    } else {
      commitmentService.create(formData);
    }
    
    setCommitments(commitmentService.getAll());
    handleCloseModal();
  };

  const handleDelete = (commitment: Commitment) => {
    if (confirm('هل أنت متأكد من حذف هذا الالتزام؟')) {
      commitmentService.delete(commitment.id);
      setCommitments(commitmentService.getAll());
    }
  };

  const handleImageCapture = (imageData: string) => {
    setFormData((prev) => ({ ...prev, attachment: imageData }));
  };

  const getStatusBadge = (status: Commitment['status']) => {
    const variants = {
      active: 'info',
      completed: 'success',
      cancelled: 'default',
      overdue: 'danger',
    } as const;

    const labels = {
      active: 'نشط',
      completed: 'مكتمل',
      cancelled: 'ملغى',
      overdue: 'متأخر',
    } as const;

    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  const getCommitmentTypeLabel = (type: Commitment['commitmentType']) => {
    const labels = {
      unauthorized_passengers: 'ركاب غير نظاميين',
      no_plate: 'بدون لوحة',
      violation: 'مخالفة',
      other: 'أخرى',
    } as const;

    return labels[type];
  };

  const columns = [
    { key: 'commitmentNumber', title: 'رقم الالتزام' },
    { 
      key: 'commitmentDate', 
      title: 'التاريخ',
      render: (value: string) => formatDate(value)
    },
    { key: 'personName', title: 'اسم الشخص' },
    { key: 'personIdNumber', title: 'رقم الهوية' },
    { 
      key: 'commitmentType', 
      title: 'النوع',
      render: (value: Commitment['commitmentType']) => getCommitmentTypeLabel(value)
    },
    { 
      key: 'status', 
      title: 'الحالة',
      render: (value: Commitment['status']) => getStatusBadge(value)
    },
    { key: 'officerName', title: 'اسم الضابط' },
  ];

  const stats = [
    { label: 'إجمالي الالتزامات', value: commitments.length, icon: FileCheck, color: 'bg-amber-500' },
    { label: 'التزامات نشطة', value: commitments.filter(c => c.status === 'active').length, icon: BadgeCheck, color: 'bg-blue-500' },
    { label: 'التزامات مكتملة', value: commitments.filter(c => c.status === 'completed').length, icon: FileText, color: 'bg-green-500' },
    { label: 'التزامات متأخرة', value: commitments.filter(c => c.status === 'overdue').length, icon: User, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">نظام الالتزامات</h1>
          <p className="text-slate-600">سجل التعهدات والالتزامات للمراجعة والمتابعة</p>
        </div>
        <Button onClick={() => handleOpenModal()} size="lg">
          <Plus className="w-5 h-5 ml-2" />
          إضافة التزام جديد
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>سجل الالتزامات</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            data={commitments}
            columns={columns}
            onAdd={() => handleOpenModal()}
            onEdit={(record) => handleOpenModal(record)}
            onView={(record) => setViewingCommitment(record)}
            onDelete={handleDelete}
            searchPlaceholder="بحث بالاسم أو رقم الهوية أو رقم الالتزام..."
            searchKeys={['commitmentNumber', 'personName', 'personIdNumber']}
          />
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingCommitment ? 'تعديل التزام' : 'إضافة التزام جديد'}
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={handleCloseModal}>
              إلغاء
            </Button>
            <Button onClick={handleSubmit}>
              {editingCommitment ? 'حفظ التعديلات' : 'إضافة'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Commitment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="رقم الالتزام"
              value={formData.commitmentNumber}
              onChange={(e) => setFormData({ ...formData, commitmentNumber: e.target.value })}
              required
              readOnly
            />
            <Input
              type="date"
              label="تاريخ الالتزام"
              value={formData.commitmentDate}
              onChange={(e) => setFormData({ ...formData, commitmentDate: e.target.value })}
              required
            />
          </div>

          {/* Person Information */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <User className="w-5 h-5 ml-2" />
              بيانات الشخص
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Input
                label="الاسم الرباعي"
                value={formData.personName}
                onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
                required
              />
              <Input
                label="رقم الهوية"
                value={formData.personIdNumber}
                onChange={(e) => setFormData({ ...formData, personIdNumber: e.target.value })}
                required
              />
              <div className="relative">
                <Input
                  label="رقم الهاتف"
                  value={formData.personPhone}
                  onChange={(e) => setFormData({ ...formData, personPhone: e.target.value })}
                />
                <button
                  type="button"
                  className="absolute left-2 top-8 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  title="التقاط صورة للهوية"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <Input
                label="الجنسية"
                value={formData.nationality}
                onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
              />
            </div>
          </div>

          {/* Vehicle Information */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Car className="w-5 h-5 ml-2" />
              بيانات المركبة (إن وجدت)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Input
                label="رقم اللوحة"
                value={formData.vehiclePlate}
                onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value })}
              />
              <Input
                label="نوع المركبة"
                value={formData.vehicleType}
                onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
              />
              <Input
                label="لون المركبة"
                value={formData.vehicleColor}
                onChange={(e) => setFormData({ ...formData, vehicleColor: e.target.value })}
              />
              <Input
                label="الموديل"
                value={formData.vehicleModel}
                onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
              />
            </div>
          </div>

          {/* Commitment Details */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <FileText className="w-5 h-5 ml-2" />
              تفاصيل الالتزام
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="نوع الالتزام"
                value={formData.commitmentType}
                onChange={(e) => setFormData({ ...formData, commitmentType: e.target.value as Commitment['commitmentType'] })}
                options={[
                  { value: 'unauthorized_passengers', label: 'ركاب غير نظاميين' },
                  { value: 'no_plate', label: 'بدون لوحة' },
                  { value: 'violation', label: 'مخالفة' },
                  { value: 'other', label: 'أخرى' },
                ]}
                required
              />
              <Select
                label="الحالة"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as Commitment['status'] })}
                options={[
                  { value: 'active', label: 'نشط' },
                  { value: 'completed', label: 'مكتمل' },
                  { value: 'cancelled', label: 'ملغى' },
                  { value: 'overdue', label: 'متأخر' },
                ]}
                required
              />
              <Input
                label="اسم الضابط"
                value={formData.officerName}
                onChange={(e) => setFormData({ ...formData, officerName: e.target.value })}
                required
              />
              <Input
                label="اسم المساعد المستلم"
                value={formData.receiverAssistant}
                onChange={(e) => setFormData({ ...formData, receiverAssistant: e.target.value })}
              />
            </div>
            <TextArea
              label="ملاحظات"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="mt-4"
            />
          </div>

          {/* Attachment with Camera */}
          <div className="border-t border-slate-200 pt-4">
            <CameraInput
              label="صورة الالتزام / الهوية"
              onImageCapture={handleImageCapture}
              existingImage={formData.attachment || undefined}
            />
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingCommitment && (
        <Modal
          isOpen={!!viewingCommitment}
          onClose={() => setViewingCommitment(null)}
          title="تفاصيل الالتزام"
          size="lg"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">رقم الالتزام</p>
                <p className="font-semibold">{viewingCommitment.commitmentNumber}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">التاريخ</p>
                <p className="font-semibold">{formatDate(viewingCommitment.commitmentDate)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">الحالة</p>
                <div className="mt-1">{getStatusBadge(viewingCommitment.status)}</div>
              </div>
              <div>
                <p className="text-sm text-slate-600">النوع</p>
                <p className="font-semibold">{getCommitmentTypeLabel(viewingCommitment.commitmentType)}</p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h4 className="font-semibold mb-3">بيانات الشخص</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">الاسم</p>
                  <p className="font-semibold">{viewingCommitment.personName}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">رقم الهوية</p>
                  <p className="font-semibold">{viewingCommitment.personIdNumber}</p>
                </div>
                {viewingCommitment.personPhone && (
                  <div>
                    <p className="text-sm text-slate-600">الهاتف</p>
                    <p className="font-semibold">{viewingCommitment.personPhone}</p>
                  </div>
                )}
                {viewingCommitment.nationality && (
                  <div>
                    <p className="text-sm text-slate-600">الجنسية</p>
                    <p className="font-semibold">{viewingCommitment.nationality}</p>
                  </div>
                )}
              </div>
            </div>

            {viewingCommitment.vehiclePlate && (
              <div className="border-t border-slate-200 pt-4">
                <h4 className="font-semibold mb-3">بيانات المركبة</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600">اللوحة</p>
                    <p className="font-semibold">{viewingCommitment.vehiclePlate}</p>
                  </div>
                  {viewingCommitment.vehicleType && (
                    <div>
                      <p className="text-sm text-slate-600">النوع</p>
                      <p className="font-semibold">{viewingCommitment.vehicleType}</p>
                    </div>
                  )}
                  {viewingCommitment.vehicleColor && (
                    <div>
                      <p className="text-sm text-slate-600">اللون</p>
                      <p className="font-semibold">{viewingCommitment.vehicleColor}</p>
                    </div>
                  )}
                  {viewingCommitment.vehicleModel && (
                    <div>
                      <p className="text-sm text-slate-600">الموديل</p>
                      <p className="font-semibold">{viewingCommitment.vehicleModel}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 pt-4">
              <h4 className="font-semibold mb-3">معلومات إضافية</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">اسم الضابط</p>
                  <p className="font-semibold">{viewingCommitment.officerName}</p>
                </div>
                {viewingCommitment.receiverAssistant && (
                  <div>
                    <p className="text-sm text-slate-600">المساعد المستلم</p>
                    <p className="font-semibold">{viewingCommitment.receiverAssistant}</p>
                  </div>
                )}
              </div>
              {viewingCommitment.notes && (
                <div className="mt-4">
                  <p className="text-sm text-slate-600 mb-2">ملاحظات</p>
                  <p className="text-slate-900">{viewingCommitment.notes}</p>
                </div>
              )}
            </div>

            {viewingCommitment.attachment && (
              <div className="border-t border-slate-200 pt-4">
                <h4 className="font-semibold mb-3">المرفقات</h4>
                <img
                  src={viewingCommitment.attachment}
                  alt="Attachment"
                  className="w-full h-64 object-cover rounded-lg border border-slate-200"
                />
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CommitmentsView;
