import React, { useEffect, useState, useMemo } from 'react';
import Header from './components/Header';
import KpiCards from './components/KpiCards';
import ChartsSection from './components/ChartsSection';
import DataTable from './components/DataTable';
import { fetchMaifipData } from './services/dataService';
import { MaifipRecord, FilterType } from './types'; 
import { Filter, RefreshCcw, AlertTriangle, Database } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<MaifipRecord[]>([]); // Raw data from sheet
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [activeDrillDown, setActiveDrillDown] = useState<{type: FilterType, value: string | null}>({
    type: null,
    value: null
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchMaifipData();
      setData(result);
    } catch (err) {
      console.error(err);
      setError("Failed to load data from Google Sheets. Ensure the sheet is public or has CSV export enabled.");
    } finally {
      setLoading(false);
    }
  };

  // Derive Years for dropdown
  const availableYears = useMemo(() => {
    const years = new Set(data.map(d => d.year).filter(y => y > 0));
    return Array.from(years).sort().reverse();
  }, [data]);

  // Data filtered ONLY by year (for the Overall Utilization Trend chart)
  const yearFilteredData = useMemo(() => {
    if (yearFilter === 'All') {
      return data;
    }
    return data.filter(d => d.year.toString() === yearFilter);
  }, [data, yearFilter]);

  // Data filtered by BOTH year and active drill-down (for KPIs, drill-down charts, and table)
  const filteredData = useMemo(() => {
    let res = yearFilteredData; // Start with year-filtered data
    
    // Apply Interactive Chart Drilldown
    if (activeDrillDown.type && activeDrillDown.value) {
      res = res.filter(d => {
        if (activeDrillDown.type === 'approvedBy') return d.approvedBy === activeDrillDown.value;
        if (activeDrillDown.type === 'classification') return d.classification === activeDrillDown.value;
        if (activeDrillDown.type === 'batchNo') return d.batchNo === activeDrillDown.value;
        return true;
      });
    }

    return res;
  }, [yearFilteredData, activeDrillDown]);


  // Calculate KPIs
  const metrics = useMemo(() => {
    // Total utilization is calculated from the 'amount' field, which maps to the AMOUNT/SUBSIDY DOH MAIFIP column.
    const totalAmount = filteredData.reduce((acc, curr) => acc + curr.amount, 0);
    const totalPatients = filteredData.length;
    const averageSubsidy = totalPatients > 0 ? totalAmount / totalPatients : 0;
    
    return { totalAmount, totalPatients, averageSubsidy };
  }, [filteredData]);

  const handleDrillDown = (type: FilterType, value: string) => {
    // Toggle off if clicking same value
    if (activeDrillDown.type === type && activeDrillDown.value === value) {
      setActiveDrillDown({ type: null, value: null });
    } else {
      setActiveDrillDown({ type, value });
    }
  };

  const clearFilters = () => {
    setYearFilter('All');
    setActiveDrillDown({ type: null, value: null });
  };

  const handleDataLinkClick = () => {
    const password = window.prompt("Please enter the password to access the data sheet:");
    const correctPassword = "osmak123"; 

    if (password === correctPassword) {
      window.open("https://docs.google.com/spreadsheets/d/1nLkhUy9yXpw9-C8wLTVmZYvkHZePSRB7y86isfX4YJ0/edit?gid=1871937924#gid=1871937924", "_blank");
    } else if (password !== null) { // password !== null means user didn't cancel
      alert("Incorrect password. Access denied.");
    }
  };

  return (
    <div className="min-h-screen bg-bg-main flex flex-col">
      <Header />

      <main className="flex-grow p-4 md:p-6 max-w-7xl mx-auto w-full">
        
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-osmak-green/10 rounded-full text-osmak-green">
              <Filter className="w-5 h-5" />
            </div>
            <span className="font-semibold text-gray-700">Filters:</span>
            
            <select 
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:ring-2 focus:ring-osmak-green focus:border-osmak-green outline-none"
            >
              <option value="All">All Years</option>
              {availableYears.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            {activeDrillDown.type && (
              <span className="ml-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium">
                {activeDrillDown.type}: {activeDrillDown.value}
                <button onClick={() => setActiveDrillDown({ type: null, value: null })} className="ml-1 hover:text-blue-900 font-bold">&times;</button>
              </span>
            )}
          </div>

          <div className="flex gap-2">
            {(yearFilter !== 'All' || activeDrillDown.type) && (
              <button 
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-osmak-red underline"
              >
                Clear Filters
              </button>
            )}
            <button 
              // This function re-fetches the latest data directly from the Google Sheet
              onClick={loadData} 
              className="flex items-center gap-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded transition-colors"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button 
              onClick={handleDataLinkClick} 
              className="flex items-center gap-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded transition-colors"
            >
              <Database className="w-4 h-4" />
              Data
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-osmak-green"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded shadow-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 font-medium">Error Loading Data</p>
                <p className="text-sm text-red-600 mt-1">{error}</p>
                <p className="text-xs text-red-500 mt-2">Check the console for more details. The Google Sheet must be published or publicly accessible.</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <KpiCards metrics={metrics} />
            
            <ChartsSection 
              data={filteredData} // For all charts now
              overallData={data} // Pass unfiltered data for global comparison charts
              onDrillDown={handleDrillDown} 
            />
            
            <DataTable 
              data={filteredData} 
              title={activeDrillDown.type ? `Filtered Records: ${activeDrillDown.value}` : 'Recent Records'} 
            />
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 p-4 text-center text-xs text-gray-500 mt-8">
        © {new Date().getFullYear()} Ospital ng Makati - Social Services | Data Source: Google Sheets
      </footer>
    </div>
  );
};

export default App;