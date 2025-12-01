import React from 'react';
import { DashboardMetrics } from '../types';
import { Users, Banknote, Award } from 'lucide-react';

interface KpiCardsProps {
  metrics: DashboardMetrics;
}

const KpiCards: React.FC<KpiCardsProps> = ({ metrics }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(val);

  const cards = [
    {
      label: 'Total Utilization',
      value: formatCurrency(metrics.totalAmount),
      icon: Banknote,
      color: 'text-osmak-green',
      bg: 'bg-green-50',
      hoverInfo: 'Total sum of DOH MAIFIP subsidies for the current filters.'
    },
    {
      label: 'Patients Served',
      value: metrics.totalPatients.toLocaleString(),
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      hoverInfo: 'Total number of patients who received subsidies under the current filters.'
    },
    {
      label: 'Avg. Subsidy',
      value: formatCurrency(metrics.averageSubsidy),
      icon: Award,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      hoverInfo: 'Average subsidy amount per patient for the current filters.'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6"> {/* Adjusted grid for 3 cards */}
      {cards.map((card, idx) => (
        <div 
          key={idx} 
          className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
          title={card.hoverInfo} // Information shown on hover
        >
          <div>
            <p className="text-sm font-medium text-gray-500">{card.label}</p>
            <p className="text-xl font-bold text-gray-800 mt-1">{card.value}</p>
          </div>
          <div className={`p-3 rounded-full ${card.bg}`}>
            <card.icon className={`w-6 h-6 ${card.color}`} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default KpiCards;