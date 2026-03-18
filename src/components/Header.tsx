import React from "react";
import { Menu } from "lucide-react";


type HeaderProps = {
  onMenuClick?: () => void;
};

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {

  return (
    <header className="h-16 fixed top-0 left-0 right-0 bg-[#0065a1] text-white flex items-center justify-between px-6 shadow z-50">

      <div className="flex items-center gap-6">
        <button className="md:block block" onClick={onMenuClick}>
          <Menu className="text-white w-6 h-6" />
        </button>


        <h1 className="text-xl font-semibold tracking-wide">Email Jubliee Templates</h1>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-right leading-tight">
          <p className="font-semibold">Shashanka</p>
          <p className="text-left text-xs opacity-90">HR</p>
        </div>
      </div>

    </header>
  );
};

export default Header;
