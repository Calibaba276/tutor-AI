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
    <div className="flex flex-col items-center justify-center h-full space-y-8 p-6">
      {/* Brain Icon */}
      <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
        <span className="text-2xl">🧠</span>
      </div>
      
      {/* Main Heading */}
      <div className="text-center space-y-3">
        <h2 className="text-2xl font-semibold text-foreground">What can I help you with?</h2>
        <p className="text-muted-foreground">Choose a starting point or type your own message below.</p>
      </div>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onItemClick(item)}
            className="flex flex-col items-center space-y-3 p-4 bg-card rounded-xl hover:bg-accent transition-all duration-200 border border-border hover:border-primary/20"
          >
            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
              <span className="text-xl">{item.icon}</span>
            </div>
            <span className="text-card-foreground font-medium text-center text-sm">{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StartingMenu;