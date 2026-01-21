
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="py-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500">
        <p>&copy; {new Date().getFullYear()} NexusAI, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
