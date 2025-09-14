import React from 'react';

interface StartingMenuItem {
  id: number;
  title: string;
  icon: string;
  bgColor: string;
}

interface StartingMenuProps {
  items: StartingMenuItem[];
  onItemClick: (item: StartingMenuItem) => void;
}

const StartingMenu: React.FC<StartingMenuProps> = ({ items, onItemClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-6">
      {/* Brain Icon */}
      <div className="flex items-center justify-center shadow-lg">
        <img src='../src/images/tutor-ai.png' alt="Logo" className="h-24 w-24 flex items-center justify-center mx-auto" />
      </div>
      
      {/* Main Heading */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">Ready to learn together?</h2>
        <p className="text-lg text-gray-600">I've analyzed your materials. Ask me anything!</p>
      </div>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onItemClick(item)}
            className="flex flex-col items-center space-y-3 p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1 border border-gray-100"
          >
            <div className={`w-16 h-16 ${item.bgColor} rounded-2xl flex items-center justify-center shadow-md`}>
              <span className="text-2xl">{item.icon}</span>
            </div>
            <span className="text-gray-700 font-medium text-center">{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StartingMenu;