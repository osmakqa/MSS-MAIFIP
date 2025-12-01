import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 flex items-center gap-4 bg-osmak-green text-white px-4 py-3 shadow-md">
      <img 
        src="https://maxterrenal-hash.github.io/justculture/osmak-logo.png" 
        alt="OsMak Logo" 
        className="h-12 w-auto object-contain"
      />
      <div className="flex flex-col">
        <h1 className="m-0 text-lg font-bold tracking-wider uppercase leading-tight">
          OSPITAL NG MAKATI
        </h1>
        <span className="text-xs opacity-90 font-light">
          MAIFIP Utilization Dashboard – Medical Social Services
        </span>
      </div>
    </header>
  );
};

export default Header;