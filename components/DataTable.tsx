import React, { useState } from 'react';
import { MaifipRecord } from '../types';

interface DataTableProps {
  data: MaifipRecord[];
  title: string;
}

const DataTable: React.FC<DataTableProps> = ({ data, title }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = data.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(data.length / rowsPerPage);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(val);

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-osmak-green-dark">{title}</h3>
        <span className="text-sm text-gray-500">{data.length} Records found</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Patient Name</th>
              <th className="px-6 py-3">Batch No</th>
              <th className="px-6 py-3">Classification</th>
              <th className="px-6 py-3">Approved By</th>
              <th className="px-6 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {currentRows.length > 0 ? (
              currentRows.map((row) => (
                <tr key={row.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900 whitespace-nowrap">
                    {row.dateDischarged ? row.dateDischarged.toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-3">{row.patientName}</td>
                  <td className="px-6 py-3">{row.batchNo}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold
                      ${row.classification.toLowerCase().includes('indigent') ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                    `}>
                      {row.classification}
                    </span>
                  </td>
                  <td className="px-6 py-3">{row.approvedBy}</td>
                  <td className="px-6 py-3 text-right font-bold text-gray-700">
                    {formatCurrency(row.amount)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                  No data available for the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center px-4 py-3 bg-gray-50 border-t border-gray-100">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 text-xs"
            >
              Previous
            </button>
            <span className="text-xs text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 text-xs"
            >
              Next
            </button>
        </div>
      )}
    </div>
  );
};

export default DataTable;