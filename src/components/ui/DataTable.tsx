import React from 'react';
import { Search, Filter, Download, Plus, Edit, Trash2, Eye, Camera, X } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';

interface DataTableProps<T> {
  data: T[];
  columns: Array<{
    key: keyof T | string;
    title: string;
    render?: (value: any, record: T) => React.ReactNode;
  }>;
  onAdd?: () => void;
  onEdit?: (record: T) => void;
  onView?: (record: T) => void;
  onDelete?: (record: T) => void;
  searchPlaceholder?: string;
  searchKeys?: (keyof T)[];
  actionsLabel?: string;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  onAdd,
  onEdit,
  onView,
  onDelete,
  searchPlaceholder = 'بحث...',
  searchKeys,
  actionsLabel = 'إجراءات',
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredData = React.useMemo(() => {
    if (!searchTerm) return data;
    
    const term = searchTerm.toLowerCase();
    return data.filter((item) => {
      if (!searchKeys || searchKeys.length === 0) {
        return Object.values(item).some((value) =>
          String(value).toLowerCase().includes(term)
        );
      }
      
      return searchKeys.some((key) => {
        const value = item[key];
        return String(value).toLowerCase().includes(term);
      });
    });
  }, [data, searchTerm, searchKeys]);

  const getValue = (record: T, key: keyof T | string) => {
    if (typeof key === 'string') {
      return record[key as keyof T];
    }
    return record[key];
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10"
          />
        </div>
        
        <div className="flex gap-2">
          {onAdd && (
            <Button onClick={onAdd}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة جديد
            </Button>
          )}
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            تصدير
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider"
                  >
                    {column.title}
                  </th>
                ))}
                {(onEdit || onView || onDelete) && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    {actionsLabel}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (onEdit || onView || onDelete ? 1 : 0)}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    لا توجد بيانات متاحة
                  </td>
                </tr>
              ) : (
                filteredData.map((record, index) => (
                  <tr
                    key={index}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    {columns.map((column) => (
                      <td
                        key={String(column.key)}
                        className="px-6 py-4 whitespace-nowrap text-sm text-slate-900"
                      >
                        {column.render
                          ? column.render(getValue(record, column.key), record)
                          : String(getValue(record, column.key))}
                      </td>
                    ))}
                    {(onEdit || onView || onDelete) && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2 justify-end">
                          {onView && (
                            <button
                              onClick={() => onView(record)}
                              className="text-blue-600 hover:text-blue-800 p-1"
                              title="عرض"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          {onEdit && (
                            <button
                              onClick={() => onEdit(record)}
                              className="text-green-600 hover:text-green-800 p-1"
                              title="تعديل"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(record)}
                              className="text-red-600 hover:text-red-800 p-1"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-slate-500 text-center">
        عرض {filteredData.length} من {data.length} سجل
      </div>
    </div>
  );
}
