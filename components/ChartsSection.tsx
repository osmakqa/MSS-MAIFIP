import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { MaifipRecord, FilterType } from '../types';

interface ChartsSectionProps {
  data: MaifipRecord[]; // For drill-down charts
  overallData: MaifipRecord[]; // Complete unfiltered data for global comparison charts
  onDrillDown: (type: FilterType, value: string) => void;
}

const COLORS = ['#009a3e', '#007530', '#84cc16', '#eab308', '#f97316', '#dc2626', '#3b82f6'];

const ChartsSection: React.FC<ChartsSectionProps> = ({ data, overallData, onDrillDown }) => {
  
  // --- Helper Functions for Chart ---
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(val);

  const formatShortCurrency = (val: number) => {
    if (val >= 1_000_000) return `₱${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `₱${(val / 1_000).toFixed(0)}k`;
    return `₱${val}`;
  };

  // --- Data Aggregation Helpers ---
  
  // 1. Approved By Data (uses filtered data)
  const approvedByData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach(r => {
      counts[r.approvedBy] = (counts[r.approvedBy] || 0) + r.amount;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10
  }, [data]);

  // 3. Batch No Data (uses filtered data)
  const batchData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach(r => {
      const batch = r.batchNo.length > 10 ? r.batchNo.substring(0, 10) + '...' : r.batchNo;
      counts[batch] = (counts[batch] || 0) + r.amount;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [data]);

  // 4. Monthly Distribution Data (uses FILTERED data)
  const monthlyDistributionData = useMemo(() => {
    const monthlyTotals: Record<string, number> = {}; // key: "YYYY-MM"
    data.forEach(r => {
        if (r.dateDischarged) {
            const year = r.dateDischarged.getFullYear();
            const month = r.dateDischarged.getMonth(); // 0-11
            const key = `${year}-${month.toString().padStart(2, '0')}`;
            monthlyTotals[key] = (monthlyTotals[key] || 0) + r.amount;
        }
    });

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return Object.entries(monthlyTotals)
        .map(([key, amount]) => {
            const [year, month] = key.split('-');
            return {
                date: new Date(parseInt(year), parseInt(month), 1),
                name: `${monthNames[parseInt(month)]} '${year.toString().slice(2)}`,
                value: amount
            };
        })
        .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [data]);


  // 5. Total Subsidy by Amount Range (uses filtered data)
  const amountDistributionData = useMemo(() => {
    const buckets = {
      '< 5k': 0,
      '5k - 10k': 0,
      '10k - 20k': 0,
      '20k - 50k': 0,
      '> 50k': 0
    };
    data.forEach(r => {
      if (r.amount < 5000) buckets['< 5k'] += r.amount;
      else if (r.amount < 10000) buckets['5k - 10k'] += r.amount;
      else if (r.amount < 20000) buckets['10k - 20k'] += r.amount;
      else if (r.amount < 50000) buckets['20k - 50k'] += r.amount;
      else buckets['> 50k'] += r.amount;
    });
    return Object.entries(buckets).map(([name, value]) => ({ name, value }));
  }, [data]);

  // 6. Overall Yearly Subsidy Distribution (uses unfiltered data)
  const yearlyDistributionData = useMemo(() => {
    const yearlyTotals: Record<number, number> = {};
    overallData.forEach(r => {
      if (r.year && r.year > 0) {
        yearlyTotals[r.year] = (yearlyTotals[r.year] || 0) + r.amount;
      }
    });
    return Object.entries(yearlyTotals)
      .map(([year, totalAmount]) => ({ year: parseInt(year), totalAmount }))
      .sort((a, b) => a.year - b.year);
  }, [overallData]);


  const CustomTooltip = ({ active, payload, label, isCurrency = false }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 shadow-lg rounded text-sm">
          <p className="font-bold mb-1">{label}</p>
          <p className="text-osmak-green-dark">
            {isCurrency 
              ? `₱${payload[0].value.toLocaleString(undefined, {minimumFractionDigits: 2})}`
              : `${payload[0].value} Patients`
            }
          </p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-6 gap-6 mb-8">
      
      {/* 1. Monthly Subsidy Distribution Bar Chart (now full width) */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100 col-span-1 lg:col-span-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Subsidy Distribution</h3>
        <div className="h-72"> {/* Increased height for better visibility */}
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyDistributionData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 11}} interval={0}/>
              <YAxis tickFormatter={formatShortCurrency} width={50} tick={{fontSize: 12}} />
              <Tooltip content={<CustomTooltip isCurrency={true} />} />
              <Bar dataKey="value" fill="#009a3e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Approved By - Bar */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100 col-span-1 lg:col-span-2"> {/* Adjusted col-span */}
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Approvers (by Amount)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              layout="vertical"
              data={approvedByData}
              margin={{ left: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false}/>
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={100} 
                tick={{fontSize: 11}} 
                interval={0}
              />
              <Tooltip content={<CustomTooltip isCurrency={true} />} />
              <Bar 
                dataKey="value" 
                fill="#009a3e" 
                radius={[0, 4, 4, 0]} 
                onClick={(data) => onDrillDown('approvedBy', data.name)}
                cursor="pointer"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

       {/* 4. Batch No - Bar */}
       <div className="bg-white p-4 rounded-lg shadow border border-gray-100 col-span-1 lg:col-span-2"> {/* Adjusted col-span */}
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Amount per Batch No.</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={batchData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              {/* X-axis correctly uses 'name' which is mapped from the 'BATCH NO.' column in aggregation */}
              <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} angle={-15} textAnchor="end"/>
              <YAxis tickFormatter={(val) => `₱${val/1000}k`} width={50} />
              <Tooltip content={<CustomTooltip isCurrency={true} />} />
              <Bar 
                dataKey="value" 
                fill="#f97316" 
                radius={[4, 4, 0, 0]}
                onClick={(data) => onDrillDown('batchNo', data.name)}
                cursor="pointer"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 5. Total Subsidy by Amount Range - Bar */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100 col-span-1 lg:col-span-2"> {/* Adjusted col-span */}
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Total Subsidy by Amount Range</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={amountDistributionData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 12}} />
              <YAxis 
                tickFormatter={(val) => `₱${(val/1000).toFixed(0)}k`} 
                width={50}
              />
              <Tooltip content={<CustomTooltip isCurrency={true} />} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 6. Overall Yearly Subsidy Distribution - Bar Chart (full width) */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100 col-span-1 lg:col-span-6 mt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Overall Yearly Subsidy Distribution</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={yearlyDistributionData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" tick={{fontSize: 12}} />
              <YAxis tickFormatter={formatShortCurrency} width={50} tick={{fontSize: 12}} />
              <Tooltip content={<CustomTooltip isCurrency={true} />} />
              <Bar dataKey="totalAmount" fill="#007530" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default ChartsSection;